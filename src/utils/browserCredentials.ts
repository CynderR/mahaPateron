type PasswordCredentialLike = Credential & {
  id: string;
  password?: string;
};

type PasswordCredentialConstructor = new (
  data: { id: string; password: string; name?: string } | HTMLFormElement
) => PasswordCredentialLike;

const passwordCredentialCtor = (): PasswordCredentialConstructor | null => {
  if (typeof window === 'undefined') return null;
  const ctor = (window as Window & { PasswordCredential?: PasswordCredentialConstructor })
    .PasswordCredential;
  return typeof ctor === 'function' ? ctor : null;
};

/** Ask the browser password manager to keep this login when Remember me is on. */
export const storeBrowserLogin = async (
  form: HTMLFormElement | null,
  email: string,
  password: string
): Promise<void> => {
  if (typeof navigator === 'undefined' || !navigator.credentials?.store) return;

  try {
    const Ctor = passwordCredentialCtor();
    let credential: Credential | null = null;
    if (Ctor && form) {
      credential = new Ctor(form);
    } else if (Ctor) {
      credential = new Ctor({ id: email, password, name: email });
    } else if (navigator.credentials.create) {
      credential = await navigator.credentials.create({
        password: { id: email, password, name: email }
      } as CredentialCreationOptions);
    }
    if (credential) {
      await navigator.credentials.store(credential);
    }
  } catch {
    // User dismissed the prompt, or this browser has no password store API.
  }
};

/** Fill the sign-in form from credentials the browser already saved. */
export const loadBrowserLogin = async (): Promise<{ email: string; password: string } | null> => {
  if (typeof navigator === 'undefined' || !navigator.credentials?.get) return null;

  try {
    const credential = (await navigator.credentials.get({
      password: true,
      mediation: 'optional'
    } as CredentialRequestOptions)) as PasswordCredentialLike | null;

    if (!credential || credential.type !== 'password' || !credential.password) {
      return null;
    }
    return { email: credential.id, password: credential.password };
  } catch {
    return null;
  }
};
