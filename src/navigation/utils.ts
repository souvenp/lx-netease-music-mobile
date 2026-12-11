import { Navigation } from 'react-native-navigation'
import { VERSION_MODAL, PACT_MODAL, SYNC_MODE_MODAL, USER_API_UPDATE_MODAL } from './screenNames'
import themeState from '@/store/theme/state'
import { confirmDialog, openUrl } from '@/utils/tools'

export const getStatusBarStyle = (isDark: boolean) => (isDark ? 'light' : 'dark')

export const dismissOverlay = async (compId: string) => Navigation.dismissOverlay(compId)

export const pop = async (compId: string) => Navigation.pop(compId)
export const popToRoot = async (compId: string) => Navigation.popToRoot(compId)
export const popTo = async (compId: string) => Navigation.popTo(compId)

export const showPactModal = () => {
  const theme = themeState.theme

  void Navigation.showOverlay({
    component: {
      name: PACT_MODAL,
      options: {
        layout: {
          componentBackgroundColor: 'transparent',
        },
        overlay: {
          interceptTouchOutside: true,
        },
        statusBar: {
          drawBehind: true,
          visible: true,
          style: getStatusBarStyle(theme.isDark),
          backgroundColor: 'transparent',
        },
        navigationBar: {
          // visible: false,
          backgroundColor: theme['c-content-background'],
        },
        // animations: {

        //   showModal: {
        //     enter: {
        //       enabled: true,
        //       alpha: {
        //         from: 0,
        //         to: 1,
        //         duration: 300,
        //       },
        //     },
        //     exit: {
        //       enabled: true,
        //       alpha: {
        //         from: 1,
        //         to: 0,
        //         duration: 300,
        //       },
        //     },
        //   },
        // },
      },
    },
  })
}

export interface UserApiUpdateModalParams {
  apiId: string
  name: string
  log: string
  updateUrl: string
  autoUpdate: boolean
}

let userApiUpdateModalVisible = false
let navRootReady = false
let pendingUserApiUpdate: UserApiUpdateModalParams | null = null

const showLegacyUserApiUpdateAlert = (params: UserApiUpdateModalParams) => {
  void confirmDialog({
    message: `${global.i18n.t('user_api_update_alert', { name: params.name })}\n${params.log}`,
    confirmButtonText: global.i18n.t('user_api_update_alert_open_url'),
    cancelButtonText: global.i18n.t('close'),
  }).then((confirm) => {
    if (!confirm || !params.updateUrl) return
    void openUrl(params.updateUrl)
  })
}

const presentUserApiUpdateModal = (params: UserApiUpdateModalParams) => {
  if (userApiUpdateModalVisible) return
  userApiUpdateModalVisible = true
  const theme = themeState.theme

  void Navigation.showOverlay({
    component: {
      name: USER_API_UPDATE_MODAL,
      passProps: params,
      options: {
        layout: {
          componentBackgroundColor: 'transparent',
        },
        overlay: {
          interceptTouchOutside: true,
        },
        statusBar: {
          drawBehind: true,
          visible: true,
          style: getStatusBarStyle(theme.isDark),
          backgroundColor: 'transparent',
        },
        navigationBar: {
          backgroundColor: theme['c-content-background'],
        },
      },
    },
  }).catch(() => {
    userApiUpdateModalVisible = false
    showLegacyUserApiUpdateAlert(params)
  })
}

export const markNavRootReady = () => {
  navRootReady = true
  if (!pendingUserApiUpdate) return
  const params = pendingUserApiUpdate
  pendingUserApiUpdate = null
  presentUserApiUpdateModal(params)
}

export const showUserApiUpdateModal = (params: UserApiUpdateModalParams) => {
  if (!navRootReady) {
    pendingUserApiUpdate = params
    return
  }
  presentUserApiUpdateModal(params)
}

export const releaseUserApiUpdateModal = () => {
  userApiUpdateModalVisible = false
}

export const hideUserApiUpdateModal = (componentId: string) => {
  releaseUserApiUpdateModal()
  void Navigation.dismissOverlay(componentId)
}

export const showVersionModal = () => {
  const theme = themeState.theme

  void Navigation.showOverlay({
    component: {
      name: VERSION_MODAL,
      options: {
        layout: {
          componentBackgroundColor: 'transparent',
        },
        overlay: {
          interceptTouchOutside: true,
        },
        statusBar: {
          drawBehind: true,
          visible: true,
          style: getStatusBarStyle(theme.isDark),
          backgroundColor: 'transparent',
        },
        navigationBar: {
          // visible: false,
          backgroundColor: theme['c-content-background'],
        },
        // animations: {

        //   showModal: {
        //     enter: {
        //       enabled: true,
        //       alpha: {
        //         from: 0,
        //         to: 1,
        //         duration: 300,
        //       },
        //     },
        //     exit: {
        //       enabled: true,
        //       alpha: {
        //         from: 1,
        //         to: 0,
        //         duration: 300,
        //       },
        //     },
        //   },
        // },
      },
    },
  })
}

export const showSyncModeModal = () => {
  const theme = themeState.theme

  void Navigation.showOverlay({
    component: {
      name: SYNC_MODE_MODAL,
      options: {
        layout: {
          componentBackgroundColor: 'transparent',
        },
        overlay: {
          interceptTouchOutside: true,
        },
        statusBar: {
          drawBehind: true,
          visible: true,
          style: getStatusBarStyle(theme.isDark),
          backgroundColor: 'transparent',
        },
        navigationBar: {
          // visible: false,
          backgroundColor: theme['c-content-background'],
        },
        // animations: {

        //   showModal: {
        //     enter: {
        //       enabled: true,
        //       alpha: {
        //         from: 0,
        //         to: 1,
        //         duration: 300,
        //       },
        //     },
        //     exit: {
        //       enabled: true,
        //       alpha: {
        //         from: 1,
        //         to: 0,
        //         duration: 300,
        //       },
        //     },
        //   },
        // },
      },
    },
  })
}

// export const showToast = (text) => {
//   Navigation.showOverlay({
//     component: {
//       name: TOAST_SCREEN,
//     },
//   })
// }
