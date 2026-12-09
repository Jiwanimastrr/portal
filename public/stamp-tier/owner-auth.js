const stampService = 'https://willgrow-stamp-service.jiwanism.workers.dev';
const ownerEmail = 'jiwanism@gmail.com';
function isStampOwner(user) {
  return user?.emailVerified && user.email?.toLowerCase() === ownerEmail;
}
async function signInOwner() {
  const provider = new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account', login_hint: ownerEmail });
  await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION);
  const result = await firebase.auth().signInWithPopup(provider);
  if (!isStampOwner(result.user)) {
    await firebase.auth().signOut();
    throw new Error('원장 Google 계정으로 로그인해 주세요.');
  }
  return result.user;
}
