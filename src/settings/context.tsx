import { PersonalDrug, validPersonal } from './personal';
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  Dose,
  drugs,
  emptySettings,
  sameAsDefault,
  Settings,
  validDose,
  validStrength,
} from './model';
import { readSettings, writeSettings } from './storage';
const Context = createContext<{
  settings: Settings;
  ready: boolean;
  busy: boolean;
  error: string;
  weight: number;
  setWeight: (weight: number) => void;
  save: (
    id: string,
    dose: Dose | undefined,
    strength: string,
  ) => Promise<boolean>;
  savePersonal: (d: PersonalDrug) => Promise<boolean>;
  removePersonal: (id: string) => Promise<boolean>;
  reset: (id?: string) => Promise<boolean>;
} | null>(null);
export function SettingsProvider({ children }: PropsWithChildren) {
  const [settings, setSettings] = useState(emptySettings);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [weight, setWeight] = useState(15);
  const current = useRef(settings);
  const writing = useRef(false);
  useEffect(() => {
    let active = true;
    readSettings()
      .then((value) => {
        if (active) {
          current.current = value;
          setSettings(value);
        }
      })
      .catch(() => {
        if (active)
          setError('Asetuksia ei voitu lukea. Käytössä ovat oletusannokset.');
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => {
      active = false;
    };
  }, []);
  async function commit(next: Settings) {
    if (!ready || writing.current) return false;
    writing.current = true;
    setBusy(true);
    try {
      await writeSettings(next);
      current.current = next;
      setSettings(next);
      setError('');
      return true;
    } catch {
      current.current = emptySettings();
      setSettings(current.current);
      setError(
        'Asetusten tallennus epäonnistui. Käytössä ovat oletusannokset. Aiemmat tallennetut muutokset voivat palata seuraavalla avauskerralla.',
      );
      return false;
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }
  async function reset(id?: string) {
    const overrides = { ...current.current.overrides };
    if (id) delete overrides[id];
    return commit({ ...current.current, overrides: id ? overrides : {} });
  }
  async function save(id: string, dose: Dose | undefined, strength: string) {
    const drug = drugs.find((d) => d.id === id);
    if (!drug || (strength && !validStrength(strength))) return false;
    const overrides = { ...current.current.overrides };
    if (dose) {
      if (!validDose(drug, dose)) return false;
      if (sameAsDefault(drug, dose)) delete overrides[id];
      else overrides[id] = { ...dose, modifiedAt: new Date().toISOString() };
    } else if (drug.defaultDose !== 'table' || overrides[id]) return false;
    const strengths = { ...current.current.strengths };
    if (strength) strengths[id] = strength.replace('.', ',');
    else delete strengths[id];
    return commit({
      ...current.current,
      overrides,
      ...(Object.keys(strengths).length || current.current.strengths
        ? { strengths }
        : {}),
    });
  }
  async function savePersonal(d: PersonalDrug) {
    const list = current.current.personal ?? [];
    const key = (s: string) => s.trim().toLocaleLowerCase('fi');
    if (
      !validPersonal(d) ||
      drugs.some((x) => key(x.name) === key(d.name)) ||
      list.some((x) => x.id !== d.id && key(x.name) === key(d.name))
    )
      return false;
    return commit({
      ...current.current,
      personal: list.some((x) => x.id === d.id)
        ? list.map((x) => (x.id === d.id ? d : x))
        : [...list, d],
    });
  }
  async function removePersonal(id: string) {
    return commit({
      ...current.current,
      personal: (current.current.personal ?? []).filter((x) => x.id !== id),
    });
  }
  return (
    <Context.Provider
      value={{
        settings,
        ready,
        busy,
        error,
        weight,
        setWeight,
        save,
        reset,
        savePersonal,
        removePersonal,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useSettings() {
  const context = useContext(Context);
  if (!context) throw new Error('SettingsProvider puuttuu');
  return context;
}
