import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.clipfind.mobile',
  appName: 'PicFind',
  webDir: 'public',
  server: {
    url: 'https://clipfind-ivory.vercel.app',
    cleartext: false,
  },
};

export default config;
