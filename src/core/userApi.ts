import { action, state } from '@/store/userApi'
import {
  addUserApi,
  getUserApiScript,
  removeUserApi as removeUserApiFromStore,
  setUserApiAllowShowUpdateAlert as setUserApiAllowShowUpdateAlertFromStore,
  setUserApiAutoUpdate as setUserApiAutoUpdateFromStore,
  setUserApiImportUrl,
  parseUserApiScript,
  updateUserApiScript,
} from '@/utils/data'
import { destroy, loadScript } from '@/utils/nativeModules/userApi'
import { log as writeLog } from '@/utils/log'
import {getAllKeys, removeDataMultiple, saveDataMultiple} from "@/plugins/storage.ts";
import {storageDataPrefix} from "@/config/constant.ts";
import { httpFetch } from '@/utils/request'
import settingState from '@/store/setting/state'
import { toast } from '@/utils/tools'

const appliedUpdateUrl = new Map<string, string>()
const updatingUserApiIds = new Set<string>()

export const didApplyUpdateUrl = (id: string, url: string) => appliedUpdateUrl.get(id) === url

export const setUserApi = async (apiId: string) => {
  global.lx.qualityList = {}
  setUserApiStatus(false, 'initing')

  const target = state.list.find((api) => api.id === apiId)
  if (!target) throw new Error('api not found')
  const script = await getUserApiScript(target.id)
  loadScript({ ...target, script })
}

export const destroyUserApi = () => {
  destroy()
}

export const setUserApiStatus: (typeof action)['setStatus'] = (status, message) => {
  action.setStatus(status, message)
}

export const setUserApiList: (typeof action)['setUserApiList'] = (list) => {
  action.setUserApiList(list)
}

export const importUserApi = async (script: string, importUrl?: string) => {
  const info = await addUserApi(script, importUrl)
  action.addUserApi(info)
}

export const removeUserApi = async (ids: string[]) => {
  const list = await removeUserApiFromStore(ids)
  action.setUserApiList(list)
}

export const setUserApiAllowShowUpdateAlert = async (id: string, enable: boolean) => {
  await setUserApiAllowShowUpdateAlertFromStore(id, enable)
  action.setUserApiAllowShowUpdateAlert(id, enable)
}

export const setUserApiAutoUpdate = async (id: string, enable: boolean) => {
  await setUserApiAutoUpdateFromStore(id, enable)
  action.setUserApiAutoUpdate(id, enable)
}

const readUserApiScript = (body: unknown) => {
  if (typeof body !== 'string') throw new Error(global.i18n.t('user_api_update_invalid'))
  if (body.length > 9_000_000) throw new Error('Too large script')
  const parsed = parseUserApiScript(body)
  if (!parsed) throw new Error(global.i18n.t('user_api_update_invalid'))
  return parsed.script
}

export const updateUserApiFromUrl = async (
  id: string,
  url: string
): Promise<'updated' | 'unchanged' | 'busy'> => {
  if (!/^https?:\/\//.test(url)) throw new Error(global.i18n.t('user_api_update_invalid'))
  if (updatingUserApiIds.has(id)) return 'busy'
  updatingUserApiIds.add(id)
  try {
    const script = await httpFetch(url).promise.then((resp: { body: unknown }) =>
      readUserApiScript(resp.body)
    )
    const current = (await getUserApiScript(id)).replace(/^\uFEFF/, '')
    appliedUpdateUrl.set(id, url)
    if (current === script) {
      const info = await setUserApiImportUrl(id, url)
      if (info) action.replaceUserApi(info)
      return 'unchanged'
    }
    const info = await updateUserApiScript(id, script, url)
    action.replaceUserApi(info)
    if (settingState.setting['common.apiSource'] === id) await setUserApi(id)
    return 'updated'
  } finally {
    updatingUserApiIds.delete(id)
  }
}

export const runUserApiUpdate = async (id: string, url: string) => {
  try {
    const result = await updateUserApiFromUrl(id, url)
    if (result === 'busy') return result
    toast(
      global.i18n.t(result === 'updated' ? 'user_api_update_success' : 'user_api_update_same'),
      'long'
    )
    return result
  } catch (err: any) {
    toast(global.i18n.t('user_api_update_failed', { message: err.message }), 'long')
    throw err
  }
}

export const overwriteUserApis = async (data: { list: LX.UserApi.UserApiInfo[], scripts: Record<string, string> }) => {
  try {
    // 1. 清理不再存在的旧脚本
    const allKeys = await getAllKeys();
    const oldScriptKeys = allKeys.filter(key => key.startsWith(storageDataPrefix.userApi) && key !== storageDataPrefix.userApi);
    const newScriptIds = new Set(Object.keys(data.scripts));
    const keysToRemove = oldScriptKeys.filter(key => {
      const scriptId = key.substring(storageDataPrefix.userApi.length);
      return !newScriptIds.has(scriptId);
    });
    if (keysToRemove.length) await removeDataMultiple(keysToRemove);

    // 2. 批量保存新的元数据和所有脚本内容
    const saveTasks: Array<[string, any]> = [];
    saveTasks.push([storageDataPrefix.userApi, data.list]);
    for (const [id, script] of Object.entries(data.scripts)) {
      saveTasks.push([`${storageDataPrefix.userApi}${id}`, script]);
    }
    await saveDataMultiple(saveTasks);

    // 3. 更新内存中的状态
    action.setUserApiList(data.list);
  } catch (error: any) {
    log.error('Overwrite user apis failed:', error.message);
    throw error;
  }
};

export const log = {
  r_info(...params: any[]) {
    writeLog.info(...params)
  },
  r_warn(...params: any[]) {
    writeLog.warn(...params)
  },
  r_error(...params: any[]) {
    writeLog.error(...params)
  },
  log(...params: any[]) {
    if (global.lx.isEnableUserApiLog) writeLog.info(...params)
  },
  info(...params: any[]) {
    if (global.lx.isEnableUserApiLog) writeLog.info(...params)
  },
  warn(...params: any[]) {
    if (global.lx.isEnableUserApiLog) writeLog.warn(...params)
  },
  error(...params: any[]) {
    if (global.lx.isEnableUserApiLog) writeLog.error(...params)
  },
}
