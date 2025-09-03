import { firestore } from '../firebase/config';

/**
 * Thêm một user mới
 */
export async function addUserToDB(userData) {
  if (!userData || !userData.uid || !userData.email) {
    const errorMessage =
      'Dữ liệu người dùng không hợp lệ. Thiếu uid hoặc email.';
    throw new Error(errorMessage);
  }
  try {
    const db = firestore();
    const userDocRef = db.collection('users').doc(userData.uid);
    const newUserDocumentData = {
      uid: userData.uid,
      email: userData.email,
      displayName: userData?.displayName || '',
      photoURL: userData?.photoURL || '',
      createdAt: firestore.FieldValue.serverTimestamp(),
    };

    await userDocRef.set(newUserDocumentData);

    return userData.uid;
  } catch (error) {
    console.error('Lỗi khi tạo document người dùng trong Firestore:', error);
    throw error;
  }
}
