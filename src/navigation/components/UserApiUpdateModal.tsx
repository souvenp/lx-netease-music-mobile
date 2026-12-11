import { useEffect, useState } from 'react'
import { View, ScrollView } from 'react-native'

import Button from '@/components/common/Button'
import CheckBox from '@/components/common/CheckBox'
import Text from '@/components/common/Text'
import { runUserApiUpdate, setUserApiAutoUpdate } from '@/core/userApi'
import { useI18n } from '@/lang'
import {
  hideUserApiUpdateModal,
  releaseUserApiUpdateModal,
  type UserApiUpdateModalParams,
} from '@/navigation/utils'
import { useTheme } from '@/store/theme/hook'
import { createStyle, openUrl } from '@/utils/tools'
import ModalContent from './ModalContent'

const UserApiUpdateModal = ({
  componentId,
  apiId,
  name,
  log,
  updateUrl,
  autoUpdate,
}: UserApiUpdateModalParams & { componentId: string }) => {
  const theme = useTheme()
  const t = useI18n()
  const [checked, setChecked] = useState(autoUpdate)
  const [updating, setUpdating] = useState(false)

  useEffect(() => releaseUserApiUpdateModal, [])

  const handleClose = () => {
    hideUserApiUpdateModal(componentId)
  }

  const handleCheck = (value: boolean) => {
    setChecked(value)
    if (apiId) void setUserApiAutoUpdate(apiId, value)
  }

  const handleOpen = () => {
    if (updateUrl) void openUrl(updateUrl)
  }

  const handleUpdate = async () => {
    if (!apiId || !updateUrl || updating) return
    setUpdating(true)
    try {
      const result = await runUserApiUpdate(apiId, updateUrl)
      if (result === 'updated') handleClose()
    } catch {
      // 失败提示由 runUserApiUpdate 统一弹出。
    } finally {
      setUpdating(false)
    }
  }

  return (
    <ModalContent>
      <View style={styles.main}>
        <Text style={styles.title}>{t('user_api_update_alert', { name })}</Text>
        <ScrollView style={styles.content} keyboardShouldPersistTaps={'always'}>
          <Text selectable size={13}>
            {log}
          </Text>
        </ScrollView>
        <View style={styles.check}>
          <CheckBox check={checked} label={t('user_api_auto_update')} onChange={handleCheck} />
        </View>
      </View>
      <View style={styles.btns}>
        <Button style={{ ...styles.btn, backgroundColor: theme['c-button-background'] }} onPress={handleClose}>
          <Text size={13} color={theme['c-button-font']}>
            {t('close')}
          </Text>
        </Button>
        <Button style={{ ...styles.btn, backgroundColor: theme['c-button-background'] }} onPress={handleOpen}>
          <Text size={13} color={theme['c-button-font']}>
            {t('user_api_update_alert_open_url')}
          </Text>
        </Button>
        <Button
          disabled={updating || !apiId}
          style={{ ...styles.btn, backgroundColor: theme['c-button-background'] }}
          onPress={() => {
            void handleUpdate()
          }}
        >
          <Text size={13} color={theme['c-button-font']}>
            {updating ? t('user_api_update_loading') : t('user_api_update_btn')}
          </Text>
        </Button>
      </View>
    </ModalContent>
  )
}

const styles = createStyle({
  main: {
    flexShrink: 1,
    marginTop: 15,
    marginLeft: 15,
    marginRight: 15,
    marginBottom: 10,
  },
  content: {
    flexGrow: 0,
    maxHeight: 220,
  },
  title: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 12,
  },
  check: {
    marginTop: 12,
  },
  btns: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 15,
    paddingLeft: 15,
  },
  btn: {
    flex: 1,
    paddingTop: 10,
    paddingBottom: 10,
    paddingLeft: 8,
    paddingRight: 8,
    alignItems: 'center',
    borderRadius: 4,
    marginRight: 15,
  },
})

export default UserApiUpdateModal
