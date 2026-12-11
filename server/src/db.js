import mysql from "mysql2/promise";
export function createPool() {
  return mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "shine_notes",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "shine_notes",
    connectionLimit: 10,
    timezone: "Z",
  });
}
/** @typedef {import("../../types.js").Repository} Repository */
/** @implements {Repository} */
export class MysqlRepository {
  /** @param {import("../../types.js").SqlPool} pool */
  constructor(pool) {
    this.pool = pool;
  }
  /** @param {string} email @returns {Promise<import("../../types.js").StoredUser|undefined>} */
  async findUser(email) {
    const [rows] = await this.pool.execute(
      "SELECT id,name,email,password_hash FROM users WHERE email=?",
      [email],
    );
    return /** @type {import("../../types.js").StoredUser[]} */ (rows)[0];
  }
  /** @param {{name:string,email:string,password_hash:string}} data @returns {Promise<import("../../types.js").User>} */
  async createUser({ name, email, password_hash }) {
    const [result] = await this.pool.execute(
      "INSERT INTO users (name,email,password_hash) VALUES (?,?,?)",
      [name, email, password_hash],
    );
    return {
      id: /** @type {import("../../types.js").SqlResult} */ (result).insertId,
      name,
      email,
    };
  }
  /** @param {string} token @param {number} userId @param {Date} expiresAt @returns {Promise<void>} */
  async createSession(token, userId, expiresAt) {
    await this.pool.execute(
      "INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)",
      [token, userId, expiresAt],
    );
  }
  /** @param {string} token @returns {Promise<import("../../types.js").User|undefined>} */
  async sessionUser(token) {
    const [rows] = await this.pool.execute(
      "SELECT u.id,u.name,u.email FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>UTC_TIMESTAMP()",
      [token],
    );
    return /** @type {import("../../types.js").User[]} */ (rows)[0];
  }
  /** @param {string} token @returns {Promise<void>} */
  async deleteSession(token) {
    await this.pool.execute("DELETE FROM sessions WHERE token_hash=?", [token]);
  }
  /** @param {number} userId @returns {Promise<import("../../types.js").Note[]>} */
  async listNotes(userId) {
    const [rows] = await this.pool.execute(
      "SELECT id,title,content,created_at,updated_at FROM notes WHERE user_id=? AND id NOT IN (SELECT note_id FROM note_trash) ORDER BY updated_at DESC,id DESC",
      [userId],
    );
    return /** @type {import("../../types.js").Note[]} */ (rows);
  }
  /** @param {number} userId @param {number|null} id @param {import("../../types.js").NoteInput} data @returns {Promise<import("../../types.js").Note|null>} */
  async saveNote(userId, id, { title, content }) {
    if (id) {
      const [result] = await this.pool.execute(
        "UPDATE notes SET title=?,content=?,updated_at=UTC_TIMESTAMP(3) WHERE id=? AND user_id=? AND id NOT IN (SELECT note_id FROM note_trash)",
        [title, content, id, userId],
      );
      if (
        !/** @type {import("../../types.js").SqlResult} */ (result).affectedRows
      )
        return null;
    } else {
      const [result] = await this.pool.execute(
        "INSERT INTO notes (user_id,title,content,created_at,updated_at) VALUES (?,?,?,UTC_TIMESTAMP(3),UTC_TIMESTAMP(3))",
        [userId, title, content],
      );
      id = /** @type {import("../../types.js").SqlResult} */ (result).insertId;
    }
    const [rows] = await this.pool.execute(
      "SELECT id,title,content,created_at,updated_at FROM notes WHERE id=? AND user_id=?",
      [id, userId],
    );
    return /** @type {import("../../types.js").Note[]} */ (rows)[0] || null;
  }
  /** @param {number} userId @returns {Promise<import("../../types.js").Note[]>} */
  async listTrash(userId) {
    const [rows] = await this.pool.execute(
      "SELECT n.id,n.title,n.content,n.created_at,n.updated_at FROM notes n JOIN note_trash t ON t.note_id=n.id WHERE n.user_id=? ORDER BY t.deleted_at DESC",
      [userId],
    );
    return /** @type {import("../../types.js").Note[]} */ (rows);
  }
  /** @param {number} userId @param {number} id @returns {Promise<boolean>} */
  async restoreNote(userId, id) {
    const [result] = await this.pool.execute(
      "DELETE t FROM note_trash t JOIN notes n ON n.id=t.note_id WHERE n.id=? AND n.user_id=?",
      [id, userId],
    );
    return (
      /** @type {import("../../types.js").SqlResult} */ (result).affectedRows >
      0
    );
  }
  /** @param {number} userId @param {import("../../types.js").NoteInput[]} notes @returns {Promise<void>} */
  async importNotes(userId, notes) {
    let connection;
    try {
      connection = await this.pool.getConnection();
      await connection.beginTransaction();
      for (const n of notes)
        await connection.execute(
          "INSERT INTO notes (user_id,title,content,created_at,updated_at) VALUES (?,?,?,UTC_TIMESTAMP(3),UTC_TIMESTAMP(3))",
          [userId, n.title, n.content],
        );
      await connection.commit();
    } catch (error) {
      if (connection) {
        try {
          await connection.rollback();
        } catch {
          /* Preserve the original failure. */
        }
      }
      throw error;
    } finally {
      connection?.release();
    }
  }
  /** @param {number} userId @param {number} id @returns {Promise<boolean>} */
  async deleteNote(userId, id) {
    const [result] = await this.pool.execute(
      "INSERT INTO note_trash (note_id,deleted_at) SELECT id,UTC_TIMESTAMP(3) FROM notes WHERE id=? AND user_id=? AND id NOT IN (SELECT note_id FROM note_trash)",
      [id, userId],
    );
    return (
      /** @type {import("../../types.js").SqlResult} */ (result).affectedRows >
      0
    );
  }
}
