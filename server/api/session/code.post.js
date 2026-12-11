// Step 1: email a sign-in code. The response is the same whether or not the address may sign in,
// so the form can't be used to find out which emails have accounts.
export default defineEventHandler(async (event) => {
  const email = normalizeEmail((await readBody(event))?.email);
  assertEmail(email);

  if (canSignIn(event, email)) {
    const code = await issueCode(event, email);
    if (code) {
      try {
        await sendCodeEmail(event, email, code);
      } catch (error) {
        await discardCode(email);
        throw error;
      }
    }
  }

  return { sent: true };
});
