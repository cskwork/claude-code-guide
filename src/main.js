import { createApp } from 'vue'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(router)
// Wait for the first route so a deep link does not render the home page first.
router.isReady().then(() => app.mount('#app'))
