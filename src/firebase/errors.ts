import { initializeFirebase } from './init';
import { errorEmitter } from './error-emitter';

export class FirestorePermissionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FirestorePermissionError';
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errorMessage = error instanceof Error ? error.message : String(error);
  
  // Only handle permission/security errors
  if (errorMessage.toLowerCase().includes('permission') || errorMessage.toLowerCase().includes('insufficient')) {
    let authObj: any = null;
    try {
      const { auth } = initializeFirebase();
      authObj = auth;
    } catch (e) {
      console.warn("Could not load auth context for Firestore error:", e);
    }

    const errInfo: FirestoreErrorInfo = {
      error: errorMessage,
      authInfo: {
        userId: authObj?.currentUser?.uid || null,
        email: authObj?.currentUser?.email || null,
        emailVerified: authObj?.currentUser?.emailVerified || null,
        isAnonymous: authObj?.currentUser?.isAnonymous || null,
        tenantId: authObj?.currentUser?.tenantId || null,
        providerInfo: authObj?.currentUser?.providerData?.map((provider: any) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || []
      },
      operationType,
      path
    };

    const jsonString = JSON.stringify(errInfo);
    console.error('Firestore Hardened Permission Error: ', jsonString);
    const permError = new FirestorePermissionError(jsonString);
    errorEmitter.emit('permission-error', permError);
    throw permError;
  }
}
