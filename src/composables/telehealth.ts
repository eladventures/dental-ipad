import { createGlobalState, useToggle } from '@vueuse/core';
import { useCurrentUser } from '@lfh/sdk/auth';
import { formatPersonName } from '@lfh/sdk/core';
import { useAppMeta } from '#/composables/app';
import { ref, readonly } from 'vue';

export interface TelehealthRoom {
  /** room id */
  room: string;
}

export function initializeJitsi(opts?: any) {
  const domain = opts?.domain || 'meet.jit.si';
  const scriptSrc = `https://${domain}/external_api.js`;

  return new Promise(resolve => {
    if (initializeJitsi._loaded) return resolve();
    initializeJitsi._loaded = true;
    const d = globalThis.document;
    const scriptEl = d.createElement('script');
    scriptEl.src = scriptSrc;
    scriptEl.async = 1;
    d.querySelector('head').appendChild(scriptEl);
    scriptEl.addEventListener('load', () => {
      return resolve();
    });
  });
}

export function getJitsiSdk() {
  if (!globalThis.window.JitsiMeetExternalAPI) {
    throw new Error('JitsiMeetExternalAPI is not available');
  }
  return globalThis.window.JitsiMeetExternalAPI;
}

export const useTelehealth = createGlobalState(() => {
  const [open, toggleOpen] = useToggle();
  const room = ref<TelehealthRoom>();
  const api = ref(null);
  const status = ref('idle');

  const selectRoom = async (newRoom: TelehealthRoom, opts?: any) => {
    opts = Object.assign(
      {
        toggleOpen: true,
        startCall: true,
      },
      opts,
    );

    if (!newRoom.room) return;
    if (room.value?.room !== newRoom.room) {
      room.value = newRoom;
    }

    if (opts?.toggleOpen) {
      toggleOpen(true);
    }
  };

  const endCall = async () => {
    if (!api.value) return;
    api.value.dispose();
    api.value = null;
  };

  const { name: appName } = useAppMeta();
  const currentUser = useCurrentUser();
  const startCall = async (callOpts?: any) => {
    callOpts = Object.assign(
      {
        selector: '#telehealth-mount-point',
        domain: 'meet.jit.si',
        subject: `${appName.value} Virtual Consultation`,
      },
      callOpts,
    );
    callOpts.mountPoint ||= document.querySelector(callOpts.selector);

    // ensure there is no active call
    await endCall();

    // ensure room
    if (!room.value?.room) return;
    status.value = 'calling';

    // build jitsi config
    const jitsiConfig: any = {
      roomName: room.value.room,
      parentNode: callOpts.mountPoint,
      configOverwrite: {
        disableModeratorIndicator: true,
        disableDeepLinking: true,
        prejoinPageEnabled: false,
        requireDisplayName: false,
        disablePolls: true,
        toolbarButtons: ['microphone', 'camera', 'chat', 'tileview', 'hangup'],
      },
      interfaceConfigOverwrite: {
        APP_NAME: appName.value,
        DISPLAY_WELCOME_PAGE_CONTENT: true,
        JITSI_WATERMARK_LINK: callOpts.watermarkLink,
        SETTINGS_SECTIONS: [],
        MOBILE_APP_PROMO: false,
      },
    };
    if (currentUser.value?.uid) {
      jitsiConfig.userInfo = {
        displayName: formatPersonName(currentUser.value.name),
        email: currentUser.value.email,
      };
    }

    // ensure JitsiMeetExternalAPI is loaded
    await initializeJitsi(callOpts);

    // create JitsiMeetExternalAPI instance
    const Sdk = getJitsiSdk();
    const apiInstance = (api.value = new Sdk(callOpts.domain, jitsiConfig));

    // set user avatar
    if (currentUser.value?.picURL) {
      apiInstance.executeCommand('avatarUrl', currentUser.value.picURL);
    }

    // set subject
    apiInstance.executeCommand('localSubject', callOpts.subject);

    // toggle audio
    apiInstance.executeCommand('toggleAudio');

    // handle events
    const events = callOpts.events || {};
    for (const [event, handler] of Object.entries(events)) {
      apiInstance.addListener(event, handler);
    }
    apiInstance.addListener('videoConferenceJoined', () => {
      status.value = 'connected';
    });
    apiInstance.addListener('videoConferenceLeft', () => {
      status.value = 'idle';
    });
  };

  return {
    status: readonly(status),
    open,
    toggleOpen,
    room,
    selectRoom,
    endCall,
    startCall,
  };
});
