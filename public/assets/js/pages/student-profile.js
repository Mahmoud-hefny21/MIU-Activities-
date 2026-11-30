(function () {
  const byId = (id) => document.getElementById(id);
  const details = byId('studentProfileDetails');
  if (!details) return;

  const status = byId('studentProfileStatus');
  const signIn = byId('studentProfileSignIn');
  const photo = byId('studentProfilePhoto');
  const initial = byId('studentProfileInitial');
  const photoStatus = byId('studentProfilePhotoStatus');
  const editor = byId('studentProfileEditor');
  const form = byId('studentProfileForm');
  const editStatus = byId('studentProfileEditStatus');
  const saveButton = form.querySelector('[type="submit"]');
  let profile;
  let loading;
  let photoRevision = 0;
  let photoStatusObserver;

  function renderProfile(account) {
    profile = account;
    byId('studentProfileName').textContent = profile.name || 'Student';
    byId('studentProfileMajor').textContent = profile.major || 'MIU Student';
    initial.textContent = Array.from(profile.name || profile.email || 'S')[0].toUpperCase();
    details.hidden = false;
  }

  function renderPhoto(accountPhoto) {
    photo.hidden = !accountPhoto?.url;
    if (accountPhoto?.url) photo.src = accountPhoto.url;
    else photo.removeAttribute('src');
  }

  window.loadStudentProfileView = function () {
    if (loading) return loading;
    status.classList.remove('is-error');
    status.textContent = profile ? '' : 'Loading your profile…';
    signIn.hidden = true;
    loading = (async () => {
      try {
        const response = await fetch('/api/student-auth/profile?optional=1', { cache: 'no-store' });
        if (response.status === 204 || response.status === 401) {
          profile = null;
          details.hidden = true;
          signIn.hidden = false;
          status.textContent = 'Sign in to view your profile.';
          return;
        }
        if (!response.ok) throw new Error('Your profile could not be loaded.');
        renderProfile(await response.json());
        status.textContent = '';
        const revision = photoRevision;
        const accountPhoto = await window.loadAccountPhoto?.().catch(() => null);
        if (revision === photoRevision) renderPhoto(accountPhoto);
      } catch {
        status.classList.add('is-error');
        status.textContent = 'Your profile could not be loaded. Try again shortly.';
      } finally {
        loading = null;
      }
    })();
    return loading;
  };

  photo.addEventListener('error', () => renderPhoto(null));
  window.addEventListener('miu:account-photo-changed', (event) => {
    photoRevision++;
    renderPhoto(event.detail);
  });
  byId('studentProfilePhotoButton').addEventListener('click', () => {
    const upload = byId('headerAccountPhotoButton');
    const uploadStatus = byId('headerAccountPhotoStatus');
    if (!upload || !uploadStatus) {
      photoStatus.textContent = 'The photo picker is still loading. Try again shortly.';
      return;
    }
    photoStatus.textContent = '';
    photoStatusObserver?.disconnect();
    photoStatusObserver = new MutationObserver(() => {
      photoStatus.textContent = uploadStatus.hidden ? '' : uploadStatus.textContent;
    });
    photoStatusObserver.observe(uploadStatus, { childList: true, characterData: true, subtree: true, attributeFilter: ['hidden'] });
    upload.click();
  });

  byId('studentProfileEditButton').addEventListener('click', () => {
    if (!profile) return;
    for (const input of form.querySelectorAll('input[name]')) input.value = profile[input.name] || '';
    editStatus.textContent = '';
    editor.showModal();
  });
  byId('studentProfileCancelButton').addEventListener('click', () => editor.close());
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!profile || saveButton.disabled) return;
    const changes = Object.fromEntries(new FormData(form).entries());
    saveButton.disabled = true;
    editStatus.textContent = 'Saving…';
    editStatus.classList.remove('is-error');
    try {
      renderProfile(await saveStudentProfile({ ...profile, ...changes }));
      editor.close();
      status.textContent = 'Profile updated.';
    } catch (error) {
      editStatus.classList.add('is-error');
      editStatus.textContent = error.message;
    } finally {
      saveButton.disabled = false;
    }
  });
})();
