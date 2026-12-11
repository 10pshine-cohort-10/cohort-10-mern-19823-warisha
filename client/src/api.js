/** @overload @param {'/auth/me'|'/auth/login'|'/auth/signup'} path @param {import('../../types.js').ApiOptions} [options] @returns {Promise<import('../../types.js').IdentityResult>} */
/** @overload @param {'/notes'|'/trash'} path @returns {Promise<import('../../types.js').NoteListResult>} */
/** @overload @param {'/notes/import'} path @param {import('../../types.js').ApiOptions} options @returns {Promise<import('../../types.js').ImportResult>} */
/** @overload @param {string} path @param {import('../../types.js').ApiOptions} options @returns {Promise<import('../../types.js').SavedNoteResult|null>} */
/** @param {string} path @param {import('../../types.js').ApiOptions} [options] @returns {Promise<import('../../types.js').IdentityResult|import('../../types.js').NoteListResult|import('../../types.js').ImportResult|import('../../types.js').SavedNoteResult|null>} */
export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      credentials: "same-origin",
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
  } catch {
    throw new Error(
      "Unable to reach the server. Please check your connection and try again.",
    );
  }
  if (response.status === 204) return null;
  let data;
  try {
    data = await response.json();
  } catch {
    const error = /** @type {import("../../types.js").StatusError} */ (
      new Error("The server returned an unexpected response. Please try again.")
    );
    error.status = response.status;
    throw error;
  }
  if (!response.ok) {
    const error = /** @type {import("../../types.js").StatusError} */ (
      new Error(data?.error || "Request failed.")
    );
    error.status = response.status;
    throw error;
  }
  return data;
}
