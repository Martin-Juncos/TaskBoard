import type { PublicUser } from "../services/user-service";

// Agrega la identidad autenticada al tipo Request de Express.
declare global {
  namespace Express {
    interface Request {
      user?: PublicUser;
    }
  }
}

export {};
