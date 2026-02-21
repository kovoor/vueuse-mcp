export const GITHUB_OWNER = 'vueuse';
export const GITHUB_REPO = 'vueuse';
export const GITHUB_BRANCH = 'main';

export const PACKAGES = [
  'core',
  'shared',
  'math',
  'integrations',
  'router',
  'rxjs',
  'firebase',
  'electron',
] as const;

export type PackageName = (typeof PACKAGES)[number];

export const RAW_BASE = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}`;
export const API_BASE = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}`;

export const CONCURRENCY = 10;

export const CATEGORY_MAPPINGS: Record<string, string[]> = {
  'State': ['state', 'store', 'storage', 'persist', 'reactive', 'ref'],
  'Browser': ['browser', 'dom', 'window', 'document', 'screen', 'navigator', 'clipboard', 'fullscreen', 'title'],
  'Sensors': ['sensor', 'mouse', 'keyboard', 'scroll', 'resize', 'focus', 'hover', 'visibility', 'device', 'motion', 'orientation', 'battery', 'network', 'geolocation', 'idle'],
  'Animation': ['animation', 'transition', 'interval', 'timeout', 'timestamp', 'raf', 'now'],
  'Component': ['component', 'slot', 'template', 'virtual', 'teleport'],
  'Watch': ['watch', 'whenever', 'until', 'debounce', 'throttle', 'pausable', 'ignorable'],
  'Reactivity': ['reactivity', 'computed', 'ref', 'reactive', 'toref'],
  'Array': ['array', 'list', 'sort', 'filter', 'unique'],
  'Time': ['time', 'date', 'timestamp', 'interval', 'timeout', 'stopwatch', 'ago'],
  'Utilities': ['utility', 'toggle', 'counter', 'cycle', 'clamp', 'base64'],
  'Network': ['fetch', 'websocket', 'eventsource', 'sse', 'axios', 'http', 'url'],
  'Elements': ['element', 'intersection', 'mutation', 'resize', 'draggable', 'drop'],
};

export const USE_CASE_MAPPINGS: Record<string, string[]> = {
  'persist data in browser': ['useLocalStorage', 'useSessionStorage', 'useStorage'],
  'store data locally': ['useLocalStorage', 'useSessionStorage', 'useStorage'],
  'track mouse position': ['useMouse', 'useMouseInElement', 'useMousePressed'],
  'detect mouse movement': ['useMouse', 'useMouseInElement'],
  'handle click outside': ['onClickOutside'],
  'detect click outside element': ['onClickOutside'],
  'fetch data from api': ['useFetch', 'useAsyncState'],
  'make http request': ['useFetch', 'useAsyncState'],
  'debounce input': ['useDebounceFn', 'useDebounce', 'watchDebounced'],
  'throttle function': ['useThrottleFn', 'useThrottle', 'watchThrottled'],
  'toggle boolean': ['useToggle'],
  'dark mode': ['useDark', 'usePreferredDark', 'useColorMode'],
  'theme switching': ['useDark', 'useColorMode', 'usePreferredDark'],
  'copy to clipboard': ['useClipboard'],
  'clipboard access': ['useClipboard'],
  'fullscreen mode': ['useFullscreen'],
  'detect screen size': ['useWindowSize', 'useBreakpoints', 'useMediaQuery'],
  'responsive design': ['useBreakpoints', 'useMediaQuery', 'useWindowSize'],
  'keyboard shortcuts': ['useMagicKeys', 'useKeyModifier', 'onKeyStroke'],
  'handle keyboard input': ['useMagicKeys', 'useKeyModifier', 'onKeyStroke'],
  'drag and drop': ['useDraggable', 'useDropZone'],
  'scroll position': ['useScroll', 'useScrollLock', 'useInfiniteScroll'],
  'infinite scroll': ['useInfiniteScroll', 'useScroll'],
  'intersection observer': ['useIntersectionObserver', 'useElementVisibility'],
  'element visibility': ['useElementVisibility', 'useIntersectionObserver'],
  'form handling': ['useVModel', 'useVModels'],
  'v-model binding': ['useVModel', 'useVModels'],
  'websocket connection': ['useWebSocket'],
  'real-time data': ['useWebSocket', 'useEventSource'],
  'event listener': ['useEventListener'],
  'page title': ['useTitle'],
  'document head': ['useTitle'],
  'color picker': ['useEyeDropper'],
  'image lazy loading': ['useIntersectionObserver', 'useImage'],
  'device orientation': ['useDeviceOrientation', 'useDeviceMotion'],
  'battery status': ['useBattery'],
  'network status': ['useNetwork', 'useOnline'],
  'geolocation': ['useGeolocation'],
  'idle detection': ['useIdle'],
  'permission query': ['usePermission'],
  'media query': ['useMediaQuery', 'usePreferredColorScheme', 'usePreferredLanguages'],
  'async state management': ['useAsyncState', 'useFetch'],
  'countdown timer': ['useInterval', 'useIntervalFn', 'useTimeout', 'useTimeoutFn'],
  'animation frame': ['useRafFn', 'useTransition'],
};
