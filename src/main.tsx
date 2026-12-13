import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { I18nProvider } from './i18n/I18nProvider';
import { configFromEnv, createServices } from './services/registry';
import { ServicesProvider } from './services/ServicesProvider';
import { ThemeProvider } from './theme/ThemeProvider';
import './styles/tokens.css';
import './styles/app.css';

// Adapters are chosen from env (see .env.example). A host app can instead
// call createServices({...}) with its own config, token provider or SDKs.
const services = createServices(configFromEnv());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ServicesProvider services={services}>
      <ThemeProvider>
        <I18nProvider>
          <App />
        </I18nProvider>
      </ThemeProvider>
    </ServicesProvider>
  </StrictMode>,
);
