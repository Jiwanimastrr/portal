const stampService = 'https://willgrow-stamp-service.jiwanism.workers.dev';
const ownerEmail = 'jiwanism@gmail.com';
function isStampOwner(user) {
  return user?.uid === 'stamp-password-admin' || user?.emailVerified && user.email?.toLowerCase() === ownerEmail;
}
async function signInOwner(password) {
  if (!password) throw new Error('관리 비밀번호를 입력해 주세요.');
  const res = await fetch(stampService + '/owner-login', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});
  if (!res.ok) throw new Error(res.status === 429 ? '1분 뒤 다시 시도해 주세요.' : res.status === 403 ? '비밀번호를 확인해 주세요.' : '로그인 서버에 연결할 수 없습니다.');
  await firebase.auth().setPersistence(firebase.auth.Auth.Persistence.SESSION);
  return (await firebase.auth().signInWithCustomToken((await res.json()).token)).user;
}
