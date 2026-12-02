const API_STATE_URL = "/api/state";

const accountForm = document.querySelector("#accountForm");
const accountList = document.querySelector("#accountList");
const accountCount = document.querySelector("#accountCount");
const activeProfileName = document.querySelector("#activeProfileName");
const searchInput = document.querySelector("#searchInput");
const messageBox = document.querySelector("#messageBox");
const exportButton = document.querySelector("#exportButton");
const importInput = document.querySelector("#importInput");
const togglePassword = document.querySelector("#togglePassword");
const sitePassword = document.querySelector("#sitePassword");
const template = document.querySelector("#accountCardTemplate");

const accountModal = document.querySelector("#accountModal");
const settingsModal = document.querySelector("#settingsModal");
const secureActionModal = document.querySelector("#secureActionModal");

const openModalButton = document.querySelector("#openModalButton");
const openSettingsButton = document.querySelector("#openSettingsButton");
const lockAppButton = document.querySelector("#lockAppButton");
const lockFromSettingsButton = document.querySelector("#lockFromSettingsButton");

const settingsForm = document.querySelector("#settingsForm");
const settingsMessage = document.querySelector("#settingsMessage");
const currentPin = document.querySelector("#currentPin");
const newPin = document.querySelector("#newPin");
const confirmNewPin = document.querySelector("#confirmNewPin");
const defaultSiteEmail = document.querySelector("#defaultSiteEmail");
const defaultCountry = document.querySelector("#defaultCountry");
const defaultCity = document.querySelector("#defaultCity");
const defaultFirstName = document.querySelector("#defaultFirstName");
const defaultLastName = document.querySelector("#defaultLastName");
const defaultPhone = document.querySelector("#defaultPhone");
const defaultRecoveryEmail = document.querySelector("#defaultRecoveryEmail");
const defaultSecurityQuestion = document.querySelector("#defaultSecurityQuestion");
const deleteProfileButton = document.querySelector("#deleteProfileButton");
const logoutButton = document.querySelector("#logoutButton");
const currentProfileSummary = document.querySelector("#currentProfileSummary");
const profileFirstName = document.querySelector("#profileFirstName");
const profileLastName = document.querySelector("#profileLastName");
const profileUsername = document.querySelector("#profileUsername");
const profileColor = document.querySelector("#profileColor");

const pinScreen = document.querySelector("#pinScreen");
const pinForm = document.querySelector("#pinForm");
const pinEyebrow = document.querySelector("#pinEyebrow");
const pinTitle = document.querySelector("#pinTitle");
const pinDescription = document.querySelector("#pinDescription");
const pinLabel = document.querySelector("#pinLabel");
const pinInput = document.querySelector("#pinInput");
const pinConfirmWrap = document.querySelector("#pinConfirmWrap");
const pinConfirmInput = document.querySelector("#pinConfirmInput");
const pinMessage = document.querySelector("#pinMessage");
const pinSubmitButton = document.querySelector("#pinSubmitButton");
const showCreateModeButton = document.querySelector("#showCreateModeButton");
const showLoginModeButton = document.querySelector("#showLoginModeButton");
const profileSelectWrap = document.querySelector("#profileSelectWrap");
const profileSelect = document.querySelector("#loginUsername");
const setupProfileFields = document.querySelector("#setupProfileFields");
const setupFirstName = document.querySelector("#setupFirstName");
const setupLastName = document.querySelector("#setupLastName");
const setupUsername = document.querySelector("#setupUsername");
const setupProfileColor = document.querySelector("#setupProfileColor");
const setupDefaultSiteEmail = document.querySelector("#setupDefaultSiteEmail");
const setupDefaultCountry = document.querySelector("#setupDefaultCountry");
const setupDefaultCity = document.querySelector("#setupDefaultCity");
const setupDefaultPhone = document.querySelector("#setupDefaultPhone");
const setupDefaultRecoveryEmail = document.querySelector("#setupDefaultRecoveryEmail");
const setupDefaultSecurityQuestion = document.querySelector("#setupDefaultSecurityQuestion");

const secureActionForm = document.querySelector("#secureActionForm");
const secureActionTitle = document.querySelector("#secureActionTitle");
const secureActionDescription = document.querySelector("#secureActionDescription");
const securePinInput = document.querySelector("#securePinInput");
const secureActionMessage = document.querySelector("#secureActionMessage");

let appState = createInitialAppState();
let accounts = [];
let settings = createDefaultSettings();
let query = "";
let pendingSecureAction = null;
let currentAuthMode = "login";

initApp();

window.__openSettings = () => {
  if (!settingsModal || !pinScreen.classList.contains("hidden")) {
    return;
  }

  try {
    populateSettingsForm();
    hideInlineMessage(settingsMessage);
  } catch (error) {
    console.error("Impossible d'ouvrir les parametres:", error);
  }

  settingsModal.classList.remove("hidden");
  settingsModal.style.display = "grid";
  settingsModal.setAttribute("aria-hidden", "false");

  const firstInput = settingsModal.querySelector("input, textarea");
  if (firstInput) {
    setTimeout(() => firstInput.focus(), 30);
  }
};

openModalButton?.addEventListener("click", () => openModal(accountModal));
openSettingsButton?.addEventListener("click", () => window.__openSettings());
lockAppButton?.addEventListener("click", lockApplication);
lockFromSettingsButton?.addEventListener("click", () => {
  closeModal(settingsModal);
  lockApplication();
});
deleteProfileButton?.addEventListener("click", deleteCurrentProfile);
logoutButton?.addEventListener("click", logoutApplication);
showCreateModeButton?.addEventListener("click", () => showPinScreen("setup"));
showLoginModeButton?.addEventListener("click", () => showPinScreen("unlock"));

if (openSettingsButton && settingsModal) {
  openSettingsButton.onclick = (event) => {
    event.preventDefault();
    event.stopPropagation();
    openModal(settingsModal);
  };
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  if (!pinScreen.classList.contains("hidden")) {
    return;
  }

  closeModal(accountModal);
  closeModal(settingsModal);
  closeModal(secureActionModal);
});

document.addEventListener("click", (event) => {
  const settingsTrigger = event.target.closest("#openSettingsButton");
  if (settingsTrigger) {
    event.preventDefault();
    event.stopPropagation();
    window.__openSettings();
    return;
  }

  const closeButton = event.target.closest("[data-close-modal]");
  if (closeButton) {
    closeModal(document.querySelector(`#${closeButton.dataset.closeModal}`));
  }

  if (event.target === accountModal) {
    closeModal(accountModal);
  }

  if (event.target === settingsModal) {
    closeModal(settingsModal);
  }

  if (event.target === secureActionModal) {
    closeModal(secureActionModal);
  }
});

accountForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const newAccount = {
    id: createId(),
    siteName: getValue("#siteName"),
    siteUrl: getValue("#siteUrl"),
    siteEmail: getValue("#siteEmail"),
    sitePassword: document.querySelector("#sitePassword").value,
    siteNote: getValue("#siteNote"),
    username: getValue("#username"),
    country: getValue("#country"),
    city: getValue("#city"),
    birthDate: document.querySelector("#birthDate").value,
    firstName: getValue("#firstName"),
    lastName: getValue("#lastName"),
    phone: getValue("#phone"),
    recoveryEmail: getValue("#recoveryEmail"),
    securityQuestion: getValue("#securityQuestion"),
    securityAnswer: getValue("#securityAnswer"),
    twoFactorInfo: getValue("#twoFactorInfo"),
    createdAt: new Date().toISOString(),
  };

  accounts.unshift(newAccount);

  try {
    await persistState();
    accountForm.reset();
    sitePassword.type = "password";
    togglePassword.textContent = "Voir";
    closeModal(accountModal);
    showMessage("Compte ajoute en local.");
    renderAccounts();
  } catch (error) {
    accounts.shift();
    showMessage("Sauvegarde impossible sur le serveur local.", true);
  }
});

searchInput.addEventListener("input", (event) => {
  query = event.target.value.trim().toLowerCase();
  renderAccounts();
});

togglePassword.addEventListener("click", () => {
  const isHidden = sitePassword.type === "password";
  sitePassword.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "Masquer" : "Voir";
});

exportButton.addEventListener("click", async () => {
  await requestSecureAccess({
    title: "Exporter la sauvegarde",
    description: "Entre ton mot de passe pour chiffrer et exporter la sauvegarde JSON.",
    onSuccess: async (password) => {
      try {
        syncAppStateFromCurrentProfile();
        const encryptedPayload = await encryptExportPayload(appState, password);
        downloadJsonFile(encryptedPayload, "comptes-locaux-secure.json");
        showMessage("Export JSON securise cree.");
      } catch (error) {
        showMessage("Export impossible: chiffrement indisponible.", true);
      }
    },
  });
});

importInput.addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) {
    return;
  }

  try {
    const text = await file.text();
    const importedPayload = JSON.parse(text);

    if (Array.isArray(importedPayload)) {
      const nextAccounts = importedPayload.map(normalizeAccount).filter(Boolean);
      const previousAccounts = accounts;
      accounts = nextAccounts;

      try {
        await persistState();
        renderAccounts();
        showMessage("Import local termine.");
      } catch (error) {
        accounts = previousAccounts;
        showMessage("Import impossible: sauvegarde serveur indisponible.", true);
      }
      return;
    }

    if (!importedPayload?.encrypted) {
      throw new Error("Format invalide");
    }

    await requestSecureAccess({
      title: "Importer la sauvegarde",
      description: "Entre le mot de passe utilise pour dechiffrer la sauvegarde JSON.",
      onSuccess: async (password) => {
        try {
          const decryptedState = await decryptExportPayload(importedPayload, password);
          const previousState = structuredClone(appState);

          appState = mergeAppState(decryptedState);
          syncCurrentProfileState();

          try {
            await persistState();
            renderAccounts();
            configurePinScreen();
            if (!getCurrentProfile()) {
              unlockApplication();
            }
            showMessage("Import securise termine.");
          } catch (error) {
            appState = previousState;
            syncCurrentProfileState();
            showMessage("Import impossible: sauvegarde serveur indisponible.", true);
          }
        } catch (error) {
          showMessage("Import impossible: mot de passe invalide ou fichier corrompu.", true);
        }
      },
    });
  } catch (error) {
    showMessage("Import impossible: le fichier JSON est invalide.", true);
  } finally {
    event.target.value = "";
  }
});

accountList.addEventListener("click", async (event) => {
  const card = event.target.closest(".account-card");
  const accountId = card?.dataset.id;
  const account = accounts.find((entry) => entry.id === accountId);

  if (!account) {
    return;
  }

  const deleteButton = event.target.closest(".delete-button");
  if (deleteButton) {
    const previousAccounts = accounts;
    accounts = accounts.filter((entry) => entry.id !== accountId);

    try {
      await persistState();
      renderAccounts();
      showMessage("Compte supprime du stockage local.");
    } catch (error) {
      accounts = previousAccounts;
      showMessage("Suppression impossible: sauvegarde serveur indisponible.", true);
    }
    return;
  }

  const revealButton = event.target.closest(".reveal-button");
  if (revealButton) {
    await requestSecureAccess({
      title: "Voir le mot de passe",
      description: `Entre ton mot de passe pour afficher le mot de passe de ${account.siteName}.`,
      onSuccess: async () => {
        const passwordField = card.querySelector(".password-field");
        const isHidden = passwordField.type === "password";
        passwordField.type = isHidden ? "text" : "password";
        revealButton.textContent = isHidden ? "Masquer" : "Voir";
      },
    });
    return;
  }

  const copyButton = event.target.closest(".copy-button");
  if (copyButton) {
    await requestSecureAccess({
      title: "Copier le mot de passe",
      description: `Entre ton mot de passe pour copier le mot de passe de ${account.siteName}.`,
      onSuccess: async () => {
        try {
          await navigator.clipboard.writeText(account.sitePassword);
          showMessage(`Mot de passe copie pour ${account.siteName}.`);
        } catch (error) {
          showMessage("Copie impossible sur ce navigateur.", true);
        }
      },
    });
    return;
  }

  const link = event.target.closest(".account-url");
  if (link) {
    event.preventDefault();
    await requestSecureAccess({
      title: "Ouvrir le site",
      description: `Entre ton mot de passe pour ouvrir ${account.siteName}.`,
      onSuccess: async () => {
        window.open(account.siteUrl, "_blank", "noopener,noreferrer");
      },
    });
  }
});

settingsForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideInlineMessage(settingsMessage);

  const current = currentPin.value.trim();
  const next = newPin.value.trim();
  const confirm = confirmNewPin.value.trim();
  const wantsPasswordChange = Boolean(current || next || confirm);

  const previousState = structuredClone(appState);
  const previousSettings = structuredClone(settings);
  const currentProfile = getCurrentProfile();
  if (!currentProfile) {
    showInlineMessage(settingsMessage, "Aucun profil actif.", "error");
    return;
  }

  const nextUsername = profileUsername.value.trim().toLowerCase();
  if (!isValidUsername(nextUsername)) {
    showInlineMessage(settingsMessage, "L'identifiant doit contenir au moins 3 caracteres.", "error");
    return;
  }

  if (appState.profiles.some((profile) => profile.id !== currentProfile.id && profile.username === nextUsername)) {
    showInlineMessage(settingsMessage, "Cet identifiant est deja utilise.", "error");
    return;
  }

  currentProfile.firstName = profileFirstName.value.trim() || currentProfile.firstName || "Profil";
  currentProfile.lastName = profileLastName.value.trim();
  currentProfile.username = nextUsername;
  currentProfile.avatarColor = profileColor.value || currentProfile.avatarColor;
  settings.defaults = readDefaultSettingsFromForm();

  if (wantsPasswordChange) {
    if (!isValidPassword(next)) {
      settings = previousSettings;
      showInlineMessage(settingsMessage, "Le nouveau mot de passe doit contenir au moins 4 caracteres.", "error");
      return;
    }

    if (next !== confirm) {
      settings = previousSettings;
      showInlineMessage(settingsMessage, "La confirmation du nouveau mot de passe ne correspond pas.", "error");
      return;
    }

    if (!(await verifyPassword(current))) {
      settings = previousSettings;
      showInlineMessage(settingsMessage, "Le mot de passe actuel est incorrect.", "error");
      return;
    }

    settings.passwordHash = await hashSecret(next);
  }

  try {
    await persistState();
    populateSettingsForm();
    showInlineMessage(settingsMessage, wantsPasswordChange ? "Le profil et le mot de passe ont bien ete mis a jour." : "Le profil a bien ete mis a jour.", "success");
  } catch (error) {
    appState = previousState;
    syncCurrentProfileState();
    settings = previousSettings;
    showInlineMessage(settingsMessage, "Impossible d'enregistrer les parametres sur le serveur local.", "error");
  }
});

async function deleteCurrentProfile() {
  hideInlineMessage(settingsMessage);

  const currentProfile = getCurrentProfile();
  if (!currentProfile) {
    showInlineMessage(settingsMessage, "Aucun profil actif a supprimer.", "error");
    return;
  }

  if (appState.profiles.length <= 1) {
    showInlineMessage(settingsMessage, "Impossible de supprimer le dernier profil local.", "error");
    return;
  }

  const previousState = structuredClone(appState);
  appState.profiles = appState.profiles.filter((profile) => profile.id !== currentProfile.id);
  appState.currentProfileId = "";
  syncCurrentProfileState();

  try {
    await persistState();
    closeModal(settingsModal);
    renderAccounts();
    showMessage("Compte local supprime.");
    showPinScreen(appState.profiles.length > 0 ? "unlock" : "setup");
  } catch (error) {
    appState = previousState;
    syncCurrentProfileState();
    showInlineMessage(settingsMessage, "Impossible de supprimer ce profil.", "error");
  }
}

pinForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideInlineMessage(pinMessage);

  const password = pinInput.value.trim();
  const mode = pinScreen.dataset.mode;

  if (mode === "setup") {
    const confirm = pinConfirmInput.value.trim();
    const firstName = setupFirstName.value.trim();
    const lastName = setupLastName.value.trim();
    const username = setupUsername.value.trim().toLowerCase();

    if (!firstName) {
      showInlineMessage(pinMessage, "Entre au moins le prenom du compte local.", "error");
      return;
    }

    if (!isValidUsername(username)) {
      showInlineMessage(pinMessage, "Choisis un identifiant d'au moins 3 caracteres.", "error");
      return;
    }

    if (appState.profiles.some((profile) => profile.username === username)) {
      showInlineMessage(pinMessage, "Cet identifiant existe deja.", "error");
      return;
    }

    if (!isValidPassword(password)) {
      showInlineMessage(pinMessage, "Choisis un mot de passe d'au moins 4 caracteres.", "error");
      return;
    }

    if (password !== confirm) {
      showInlineMessage(pinMessage, "La confirmation du mot de passe ne correspond pas.", "error");
      return;
    }

    const profile = createProfile({
      firstName,
      lastName,
      username,
      avatarColor: setupProfileColor.value,
      passwordHash: await hashSecret(password),
      defaults: {
        siteEmail: setupDefaultSiteEmail.value.trim(),
        country: setupDefaultCountry.value.trim(),
        city: setupDefaultCity.value.trim(),
        firstName,
        lastName,
        phone: setupDefaultPhone.value.trim(),
        recoveryEmail: setupDefaultRecoveryEmail.value.trim(),
        securityQuestion: setupDefaultSecurityQuestion.value.trim(),
      },
    });

    appState.profiles.push(profile);
    appState.currentProfileId = profile.id;
    syncCurrentProfileState();

    try {
      await persistState();
      unlockApplication();
      showMessage("Compte local cree.");
    } catch (error) {
      appState = createInitialAppState();
      syncCurrentProfileState();
      showInlineMessage(pinMessage, "Impossible d'enregistrer le compte sur le serveur local.", "error");
    }
    return;
  }

  const username = profileSelect.value.trim().toLowerCase();
  const profile = appState.profiles.find((entry) => entry.username === username);

  if (!profile) {
    showInlineMessage(pinMessage, "Identifiant introuvable.", "error");
    return;
  }

  appState.currentProfileId = profile.id;
  syncCurrentProfileState();

  if (!(await verifyPassword(password))) {
    showInlineMessage(pinMessage, "Mot de passe incorrect.", "error");
    return;
  }

  unlockApplication();
});

secureActionForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideInlineMessage(secureActionMessage);

  const password = securePinInput.value.trim();
  if (!(await verifyPassword(password))) {
    showInlineMessage(secureActionMessage, "Mot de passe incorrect.", "error");
    return;
  }

  const action = pendingSecureAction;
  pendingSecureAction = null;
  closeModal(secureActionModal);

  if (typeof action === "function") {
    await action(password);
  }
});

function loadSettings() {
  return createDefaultSettings();
}

function normalizeAccount(entry) {
  if (!entry || typeof entry !== "object") {
    return null;
  }

  const siteName = String(entry.siteName || "").trim();
  const siteUrl = String(entry.siteUrl || "").trim();
  const siteEmail = String(entry.siteEmail || "").trim();
  const sitePassword = String(entry.sitePassword || "");

  if (!siteName || !siteUrl || !siteEmail || !sitePassword) {
    return null;
  }

  return {
    id: String(entry.id || createId()),
    siteName,
    siteUrl,
    siteEmail,
    sitePassword,
    siteNote: String(entry.siteNote || "").trim(),
    username: String(entry.username || "").trim(),
    country: String(entry.country || "").trim(),
    city: String(entry.city || "").trim(),
    birthDate: String(entry.birthDate || "").trim(),
    firstName: String(entry.firstName || "").trim(),
    lastName: String(entry.lastName || "").trim(),
    phone: String(entry.phone || "").trim(),
    recoveryEmail: String(entry.recoveryEmail || "").trim(),
    securityQuestion: String(entry.securityQuestion || "").trim(),
    securityAnswer: String(entry.securityAnswer || "").trim(),
    twoFactorInfo: String(entry.twoFactorInfo || "").trim(),
    createdAt: entry.createdAt || new Date().toISOString(),
  };
}

async function initApp() {
  await loadRemoteState();
  syncCurrentProfileState();
  renderAccounts();
  configurePinScreen();
}

async function loadRemoteState() {
  try {
    const response = await fetch(API_STATE_URL, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    appState = mergeAppState(data);
  } catch (error) {
    appState = createInitialAppState();
    syncCurrentProfileState();
    showMessage("Serveur local indisponible. Les donnees ne peuvent pas etre chargees.", true);
  }
}

async function persistState() {
  syncAppStateFromCurrentProfile();
  const payload = appState;

  const response = await fetch(API_STATE_URL, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
}

function renderAccounts() {
  const filteredAccounts = accounts.filter((entry) => {
    if (!query) {
      return true;
    }

    return [
      entry.siteName,
      entry.siteUrl,
      entry.siteEmail,
      entry.siteNote,
      entry.username,
      entry.country,
      entry.city,
      entry.birthDate,
      entry.firstName,
      entry.lastName,
      entry.phone,
      entry.recoveryEmail,
      entry.securityQuestion,
      entry.securityAnswer,
      entry.twoFactorInfo,
    ].some((value) => value.toLowerCase().includes(query));
  });

  accountCount.textContent = `${accounts.length} compte${accounts.length > 1 ? "s" : ""}`;
  accountList.innerHTML = "";

  if (filteredAccounts.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    emptyState.textContent = accounts.length === 0
      ? "Aucun compte enregistre pour le moment."
      : "Aucun resultat pour cette recherche.";
    accountList.appendChild(emptyState);
    return;
  }

  for (const entry of filteredAccounts) {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector(".account-card");
    const title = fragment.querySelector(".account-title");
    const url = fragment.querySelector(".account-url");
    const email = fragment.querySelector(".account-email");
    const passwordField = fragment.querySelector(".password-field");
    const noteBlock = fragment.querySelector(".note-block");
    const note = fragment.querySelector(".account-note");
    const extraBlock = fragment.querySelector(".extra-block");
    const extraGrid = fragment.querySelector(".extra-grid");
    const siteIconImage = fragment.querySelector(".site-icon-image");
    const siteIconFallback = fragment.querySelector(".site-icon-fallback");

    card.dataset.id = entry.id;
    title.textContent = entry.siteName;
    url.textContent = entry.siteUrl;
    url.href = entry.siteUrl;
    email.textContent = entry.siteEmail;
    passwordField.value = entry.sitePassword;

    siteIconFallback.textContent = getInitials(entry.siteName);
    const faviconUrl = buildFaviconUrl(entry.siteUrl);
    if (faviconUrl) {
      siteIconImage.src = faviconUrl;
      siteIconImage.alt = `Icone ${entry.siteName}`;
      siteIconImage.addEventListener("error", () => {
        siteIconImage.style.display = "none";
      }, { once: true });
      siteIconImage.addEventListener("load", () => {
        siteIconImage.style.display = "block";
      }, { once: true });
    } else {
      siteIconImage.style.display = "none";
    }

    if (entry.siteNote) {
      note.textContent = entry.siteNote;
      noteBlock.hidden = false;
    }

    const extras = [
      ["Pseudo", entry.username],
      ["Prenom", entry.firstName],
      ["Nom", entry.lastName],
      ["Date de naissance", formatBirthDate(entry.birthDate)],
      ["Pays", entry.country],
      ["Ville", entry.city],
      ["Telephone", entry.phone],
      ["Email de recuperation", entry.recoveryEmail],
      ["Question secrete", entry.securityQuestion],
      ["Reponse secrete", entry.securityAnswer],
      ["Infos 2FA / backup", entry.twoFactorInfo],
    ].filter(([, value]) => value);

    if (extras.length > 0) {
      extraBlock.hidden = false;

      for (const [label, value] of extras) {
        const item = document.createElement("div");
        const itemLabel = document.createElement("span");
        const itemValue = document.createElement("p");

        item.className = "extra-item";
        itemLabel.className = "field-label";
        itemValue.className = "extra-value";
        itemLabel.textContent = label;
        itemValue.textContent = value;
        item.append(itemLabel, itemValue);
        extraGrid.appendChild(item);
      }
    }

    accountList.appendChild(fragment);
  }
}

function configurePinScreen() {
  if (appState.profiles.length > 0) {
    showPinScreen("unlock");
  } else {
    showPinScreen("setup");
  }
}

function showPinScreen(mode) {
  if (mode === "unlock" && appState.profiles.length === 0) {
    mode = "setup";
  }

  currentAuthMode = mode;
  pinScreen.classList.remove("hidden");
  pinScreen.dataset.mode = mode;
  pinForm.reset();
  hideInlineMessage(pinMessage);

  if (mode === "setup") {
    pinEyebrow.textContent = "Nouveau compte";
    pinTitle.textContent = "Creer un compte local";
    pinDescription.textContent = "Choisis un identifiant et un mot de passe pour ce compte local. Tu pourras ensuite te connecter sans ecraser les autres.";
    pinLabel.textContent = "Mot de passe";
    pinSubmitButton.textContent = "Creer le compte";
    pinConfirmWrap.classList.remove("hidden");
    setupProfileFields.classList.remove("hidden");
    profileSelectWrap.classList.add("hidden");
    showCreateModeButton.className = "primary-button";
    showLoginModeButton.className = "ghost-button";
    setupFirstName.value = "";
    setupLastName.value = "";
    setupUsername.value = "";
    setupProfileColor.value = "#45f3ff";
    setupDefaultSiteEmail.value = "";
    setupDefaultCountry.value = "";
    setupDefaultCity.value = "";
    setupDefaultPhone.value = "";
    setupDefaultRecoveryEmail.value = "";
    setupDefaultSecurityQuestion.value = "";
  } else {
    pinEyebrow.textContent = "Connexion";
    pinTitle.textContent = "Se connecter";
    pinDescription.textContent = "Entre ton identifiant et ton mot de passe pour ouvrir ton coffre local.";
    pinLabel.textContent = "Mot de passe";
    pinSubmitButton.textContent = "Connexion";
    pinConfirmWrap.classList.add("hidden");
    setupProfileFields.classList.add("hidden");
    profileSelectWrap.classList.remove("hidden");
    showCreateModeButton.className = "ghost-button";
    showLoginModeButton.className = "primary-button";
    profileSelect.value = "";
  }

  setTimeout(() => (mode === "setup" ? setupFirstName : profileSelect).focus(), 30);
}

function unlockApplication() {
  pinScreen.classList.add("hidden");
  pinForm.reset();
  hideInlineMessage(pinMessage);
}

function lockApplication() {
  closeModal(accountModal);
  closeModal(settingsModal);
  closeModal(secureActionModal);
  showPinScreen("unlock");
}

function logoutApplication() {
  closeModal(settingsModal);
  closeModal(accountModal);
  closeModal(secureActionModal);
  appState.currentProfileId = "";
  syncCurrentProfileState();
  showPinScreen(appState.profiles.length > 0 ? "unlock" : "setup");
}

function openModal(modal) {
  if (!modal || !pinScreen.classList.contains("hidden")) {
    return;
  }

  if (modal === accountModal) {
    applyDefaultValuesToAccountForm();
  }

  if (modal === settingsModal) {
    populateSettingsForm();
    hideInlineMessage(settingsMessage);
  }

  modal.classList.remove("hidden");
  modal.style.display = "grid";
  modal.setAttribute("aria-hidden", "false");

  const firstInput = modal.querySelector("input, textarea");
  if (firstInput) {
    setTimeout(() => firstInput.focus(), 30);
  }
}

function closeModal(modal) {
  if (!modal) {
    return;
  }

  modal.classList.add("hidden");
  modal.style.display = "";
  modal.setAttribute("aria-hidden", "true");

  if (modal === secureActionModal) {
    secureActionForm.reset();
    hideInlineMessage(secureActionMessage);
    pendingSecureAction = null;
  }
}

async function requestSecureAccess({ title, description, onSuccess }) {
  secureActionTitle.textContent = title;
  secureActionDescription.textContent = description;
  secureActionForm.reset();
  hideInlineMessage(secureActionMessage);
  pendingSecureAction = onSuccess;
  openModal(secureActionModal);
}

async function verifyPassword(password) {
  if (!settings.passwordHash) {
    return false;
  }

  return (await hashSecret(password)) === settings.passwordHash;
}

async function hashSecret(password) {
  if (window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(password);
    const buffer = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  return btoa(password);
}

async function encryptExportPayload(payload, pin) {
  ensureCryptoSupport();

  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveEncryptionKey(pin, salt);
  const plaintext = new TextEncoder().encode(JSON.stringify(payload));
  const encryptedBuffer = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    plaintext,
  );

  return {
    version: 1,
    encrypted: true,
    algorithm: "AES-GCM",
    kdf: "PBKDF2",
    iterations: 250000,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    payload: bytesToBase64(new Uint8Array(encryptedBuffer)),
  };
}

async function decryptExportPayload(payload, pin) {
  ensureCryptoSupport();

  const salt = base64ToBytes(payload.salt);
  const iv = base64ToBytes(payload.iv);
  const encryptedBytes = base64ToBytes(payload.payload);
  const key = await deriveEncryptionKey(pin, salt);
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv },
    key,
    encryptedBytes,
  );

  const json = new TextDecoder().decode(decryptedBuffer);
  return JSON.parse(json);
}

async function deriveEncryptionKey(pin, salt) {
  const pinMaterial = await window.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pin),
    "PBKDF2",
    false,
    ["deriveKey"],
  );

  return window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: 250000,
      hash: "SHA-256",
    },
    pinMaterial,
    {
      name: "AES-GCM",
      length: 256,
    },
    false,
    ["encrypt", "decrypt"],
  );
}

function ensureCryptoSupport() {
  if (!window.crypto?.subtle) {
    throw new Error("Crypto unavailable");
  }
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

function isValidUsername(username) {
  return String(username || "").trim().length >= 3;
}

function isValidPassword(password) {
  return String(password || "").trim().length >= 4;
}

function showMessage(text, isError = false) {
  messageBox.hidden = false;
  messageBox.textContent = text;
  messageBox.style.background = isError ? "rgba(255, 104, 123, 0.12)" : "rgba(69, 243, 255, 0.08)";
  messageBox.style.color = isError ? "#ff9eaa" : "#45f3ff";
  messageBox.style.borderColor = isError ? "rgba(255, 104, 123, 0.24)" : "rgba(69, 243, 255, 0.2)";

  window.clearTimeout(showMessage.timeoutId);
  showMessage.timeoutId = window.setTimeout(() => {
    messageBox.hidden = true;
  }, 3200);
}

function showInlineMessage(element, text, kind) {
  element.hidden = false;
  element.className = `inline-message ${kind}`;
  element.textContent = text;
}

function hideInlineMessage(element) {
  element.hidden = true;
  element.className = "inline-message";
  element.textContent = "";
}

function buildFaviconUrl(siteUrl) {
  try {
    return `${new URL(siteUrl).origin}/favicon.ico`;
  } catch (error) {
    return "";
  }
}

function getInitials(value) {
  return String(value || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "??";
}

function formatBirthDate(value) {
  if (!value) {
    return "";
  }

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("fr-FR").format(date);
}

function createId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `account-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getValue(selector) {
  return document.querySelector(selector).value.trim();
}

function downloadJsonFile(payload, fileName) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}

function createDefaultSettings() {
  return {
    passwordHash: "",
    defaults: {
      siteEmail: "",
      country: "",
      city: "",
      firstName: "",
      lastName: "",
      phone: "",
      recoveryEmail: "",
      securityQuestion: "",
    },
  };
}

function createInitialAppState() {
  return {
    profiles: [],
    currentProfileId: "",
  };
}

function createProfile({ firstName, lastName = "", username = "", avatarColor = "", passwordHash = "", defaults = {} }) {
  return {
    id: createId(),
    firstName: String(firstName || "").trim(),
    lastName: String(lastName || "").trim(),
    username: String(username || "").trim().toLowerCase(),
    avatarColor: String(avatarColor || generateProfileColor()),
    settings: mergeSettings({
      passwordHash,
      defaults: {
        ...defaults,
      },
    }),
    accounts: [],
  };
}

function mergeAppState(raw) {
  if (Array.isArray(raw?.profiles)) {
    const profiles = raw.profiles.map(normalizeProfile).filter(Boolean);
    const currentProfileId = profiles.some((profile) => profile.id === raw.currentProfileId)
      ? raw.currentProfileId
      : profiles[0]?.id || "";

    return {
      profiles,
      currentProfileId,
    };
  }

  if (Array.isArray(raw?.accounts) || raw?.settings) {
    const migratedProfile = createProfile({
      firstName: raw?.settings?.defaults?.firstName || "Profil",
      lastName: raw?.settings?.defaults?.lastName || "",
      username: raw?.settings?.defaults?.siteEmail || `profil-${Date.now()}`,
      passwordHash: String(raw?.settings?.passwordHash || raw?.settings?.pinHash || ""),
      defaults: raw?.settings?.defaults || {},
    });

    migratedProfile.accounts = Array.isArray(raw.accounts)
      ? raw.accounts.map(normalizeAccount).filter(Boolean)
      : [];

    return {
      profiles: [migratedProfile],
      currentProfileId: migratedProfile.id,
    };
  }

  return createInitialAppState();
}

function mergeSettings(raw) {
  return {
    ...createDefaultSettings(),
    passwordHash: String(raw?.passwordHash || raw?.pinHash || ""),
    defaults: {
      ...createDefaultSettings().defaults,
      siteEmail: String(raw?.defaults?.siteEmail || ""),
      country: String(raw?.defaults?.country || ""),
      city: String(raw?.defaults?.city || ""),
      firstName: String(raw?.defaults?.firstName || ""),
      lastName: String(raw?.defaults?.lastName || ""),
      phone: String(raw?.defaults?.phone || ""),
      recoveryEmail: String(raw?.defaults?.recoveryEmail || ""),
      securityQuestion: String(raw?.defaults?.securityQuestion || ""),
      },
    };
}

function normalizeProfile(raw) {
  if (!raw || typeof raw !== "object") {
    return null;
  }

  return {
    id: String(raw.id || createId()),
    firstName: String(raw.firstName || "").trim() || "Profil",
    lastName: String(raw.lastName || "").trim(),
    username: String(raw.username || raw.settings?.defaults?.siteEmail || `profil-${String(raw.id || "").slice(0, 6)}`).trim().toLowerCase(),
    avatarColor: String(raw.avatarColor || generateProfileColor()),
    settings: mergeSettings(raw.settings),
    accounts: Array.isArray(raw.accounts) ? raw.accounts.map(normalizeAccount).filter(Boolean) : [],
  };
}

function getCurrentProfile() {
  return appState.profiles.find((profile) => profile.id === appState.currentProfileId) || null;
}

function syncCurrentProfileState() {
  const profile = getCurrentProfile();

  if (!profile) {
    accounts = [];
    settings = createDefaultSettings();
    activeProfileName.textContent = "Profil local";
    return;
  }

  accounts = profile.accounts.map((entry) => ({ ...entry }));
  settings = mergeSettings(profile.settings);
  activeProfileName.innerHTML = `<span class="topbar-profile"><span class="topbar-avatar" style="background:${profile.avatarColor}">${getInitials(getProfileLabel(profile))}</span><span>${getProfileLabel(profile)}</span></span>`;
}

function syncAppStateFromCurrentProfile() {
  const profile = getCurrentProfile();
  if (!profile) {
    return;
  }

  profile.accounts = accounts.map((entry) => ({ ...entry }));
  profile.settings = mergeSettings(settings);
}

function getProfileLabel(profile) {
  return [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim() || profile.username || "Profil local";
}

function getCurrentProfileLabel() {
  const profile = getCurrentProfile();
  return profile ? `${getProfileLabel(profile)} (${profile.username})` : "Aucun profil actif";
}

function populateSettingsForm() {
  currentPin.value = "";
  newPin.value = "";
  confirmNewPin.value = "";
  currentProfileSummary.textContent = getCurrentProfileLabel();
  const profile = getCurrentProfile();
  profileFirstName.value = profile?.firstName || "";
  profileLastName.value = profile?.lastName || "";
  profileUsername.value = profile?.username || "";
  profileColor.value = profile?.avatarColor || "#45f3ff";
  defaultSiteEmail.value = settings.defaults.siteEmail || "";
  defaultCountry.value = settings.defaults.country || "";
  defaultCity.value = settings.defaults.city || "";
  defaultFirstName.value = settings.defaults.firstName || "";
  defaultLastName.value = settings.defaults.lastName || "";
  defaultPhone.value = settings.defaults.phone || "";
  defaultRecoveryEmail.value = settings.defaults.recoveryEmail || "";
  defaultSecurityQuestion.value = settings.defaults.securityQuestion || "";
}

function readDefaultSettingsFromForm() {
  return {
    siteEmail: defaultSiteEmail.value.trim(),
    country: defaultCountry.value.trim(),
    city: defaultCity.value.trim(),
    firstName: defaultFirstName.value.trim(),
    lastName: defaultLastName.value.trim(),
    phone: defaultPhone.value.trim(),
    recoveryEmail: defaultRecoveryEmail.value.trim(),
    securityQuestion: defaultSecurityQuestion.value.trim(),
  };
}

function applyDefaultValuesToAccountForm() {
  applyDefaultValue("#siteEmail", settings.defaults.siteEmail);
  applyDefaultValue("#country", settings.defaults.country);
  applyDefaultValue("#city", settings.defaults.city);
  applyDefaultValue("#firstName", settings.defaults.firstName);
  applyDefaultValue("#lastName", settings.defaults.lastName);
  applyDefaultValue("#phone", settings.defaults.phone);
  applyDefaultValue("#recoveryEmail", settings.defaults.recoveryEmail);
  applyDefaultValue("#securityQuestion", settings.defaults.securityQuestion);
}

function applyDefaultValue(selector, value) {
  const field = document.querySelector(selector);
  if (field && !field.value.trim()) {
    field.value = value || "";
  }
}

function generateProfileColor() {
  const palette = ["#45f3ff", "#ff4ad6", "#925cff", "#6bffb8", "#ff9f43", "#ff687b"];
  return palette[Math.floor(Math.random() * palette.length)];
}
