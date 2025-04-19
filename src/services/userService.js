import {doc, serverTimestamp, setDoc} from '@react-native-firebase/firestore';
import {db} from '../firebase';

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
    const userDocRef = doc(db, 'users', userData.uid);
    const newUserDocumentData = {
      uid: userData.uid,
      email: userData.email,
      displayName: userData?.displayName || '',
      photoURL: userData?.photoURL || '',
      createdAt: serverTimestamp(),
    };

    await setDoc(userDocRef, newUserDocumentData);

    return userData.uid;
  } catch (error) {
    console.error('Lỗi khi tạo document người dùng trong Firestore:', error);
    throw error;
  }
}
