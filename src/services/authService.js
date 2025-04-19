// import {
//   createUserWithEmailAndPassword as firebaseCreateUserWithEmailAndPassword,
//   signInWithEmailAndPassword as firebaseSignInWithEmailAndPassword,
//   signOut as firebaseSignOut,
//   GoogleAuthProvider,
//   signInWithCredential,
// } from '@react-native-firebase/auth';
// import {GoogleSignin} from '@react-native-google-signin/google-signin';
// import {authInstance} from '../firebase';
// import {addUserToDB} from './userService';

/**
 * Thực hiện đăng nhập bằng tài khoản Google.
 * @returns {Promise<import('@react-native-firebase/auth').FirebaseAuthTypes.UserCredential>} Thông tin user credential sau khi đăng nhập thành công.
 * @throws Sẽ ném lỗi nếu có vấn đề xảy ra trong quá trình đăng nhập.
 */
export async function signInWithGoogle() {
  // try {
  //   // Bắt đầu quy trình đăng nhập Google để lấy ID token
  //   // await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  //   const {idToken} = await GoogleSignin.signIn();

  //   // Tạo credential Firebase với ID token từ Google
  //   const googleCredential = GoogleAuthProvider.credential(idToken);
  //   console.log('googleCredential', googleCredential);
  //   // Đăng nhập Firebase với credentials từ Google
  //   console.log('Đăng nhập Google thành công, đang đăng nhập Firebase...');
  //   return await signInWithCredential(authInstance, googleCredential); // Có lỗi
  // } catch (error) {
  //   console.error('Lỗi khi đăng nhập bằng Google:', error);
  //   throw error;
  // }
}

/**
 * Thực hiện đăng nhập bằng Email và Mật khẩu.
 * @param {string} email Địa chỉ email của người dùng.
 * @param {string} password Mật khẩu của người dùng.
 * @returns {Promise<import('@react-native-firebase/auth').FirebaseAuthTypes.UserCredential>} Thông tin user credential sau khi đăng nhập thành công.
 * @throws Sẽ ném lỗi nếu có vấn đề xảy ra (sai email/mật khẩu, người dùng không tồn tại,...).
 */
export async function signInWithEmailPassword(email, password) {
  // if (!email || !password) {
  //   throw new Error('Vui lòng cung cấp cả email và mật khẩu.');
  // }
  // try {
  //   console.log(`Đang thử đăng nhập với email: ${email}`);
  //   const userCredential = await firebaseSignInWithEmailAndPassword(
  //     authInstance,
  //     email,
  //     password,
  //   );
  //   console.log('Đăng nhập Email/Password thành công!');
  //   return userCredential;
  // } catch (error) {
  //   console.error('Lỗi khi đăng nhập bằng Email/Password:', error);
  //   throw error;
  // }
}

/**
 * Thực hiện đăng ký tài khoản mới bằng Email và Mật khẩu.
 * @param {string} email Địa chỉ email để đăng ký.
 * @param {string} password Mật khẩu cho tài khoản mới.
 * @returns {Promise<import('@react-native-firebase/auth').FirebaseAuthTypes.UserCredential>} Thông tin user credential sau khi đăng ký thành công.
 * @throws Sẽ ném lỗi nếu có vấn đề xảy ra (email đã tồn tại, mật khẩu yếu,...).
 */
export async function signUpWithEmailPassword(userData) {
  // const {email, password} = userData;

  // if (!email || !password) {
  //   throw new Error('Vui lòng cung cấp cả email và mật khẩu để đăng ký.');
  // }
  // try {
  //   console.log(`Đang thử đăng ký với email: ${email}`);
  //   const userCredential = await firebaseCreateUserWithEmailAndPassword(
  //     authInstance,
  //     email,
  //     password,
  //   );

  //   if (userCredential) {
  //     userData = {...userData, uid: userCredential?.user?.uid || ''};
  //     await addUserToDB(userData);
  //   }

  //   console.log('Đăng ký Email/Password thành công!');

  //   return userCredential;
  // } catch (error) {
  //   console.error('Lỗi khi đăng ký bằng Email/Password:', error);
  //   // let userMessage = "Đã xảy ra lỗi không mong muốn. Vui lòng thử lại sau."; // Thông báo mặc định

  //   // if (error.code) { // Kiểm tra xem có mã lỗi không (để chắc chắn là lỗi từ Firebase)
  //   //   switch (error.code) {
  //   //     case 'auth/email-already-in-use':
  //   //       userMessage = "Email này đã được sử dụng bởi một tài khoản khác";
  //   //       break;
  //   //     case 'auth/weak-password':
  //   //       userMessage = "Mật khẩu phải có ít nhất 6 ký tự";
  //   //       break;
  //   //     case 'auth/invalid-email':
  //   //       userMessage = "Địa chỉ email không hợp lệ";
  //   //       break;
  //   //     case 'auth/operation-not-allowed':
  //   //       // Lỗi này thường do bạn chưa bật phương thức đăng nhập Email/Password trong Firebase Console
  //   //       userMessage = "Phương thức đăng nhập này chưa được cho phép.";
  //   //       console.error("KIỂM TRA: Đã bật phương thức Email/Password trong Firebase Console chưa?");
  //   //       break;
  //   //     // Thêm các mã lỗi quan trọng khác bạn muốn xử lý riêng ở đây
  //   //     // Tham khảo danh sách mã lỗi của Firebase Auth:
  //   //     // https://firebase.google.com/docs/auth/admin/errors
  //   //     default:
  //   //       break;
  //   //   }
  //   // } else {
  //   //   // Có thể là lỗi mạng cục bộ, lỗi logic trong hàm createUserDocument, etc.
  //   //   userMessage = "Đã xảy ra lỗi hệ thống. Vui lòng kiểm tra kết nối mạng và thử lại.";
  //   // }
  //   throw error;
  // }
}

/**
 * Thực hiện đăng xuất người dùng khỏi Firebase.
 * Cũng nên đăng xuất khỏi Google Sign-In nếu người dùng đã đăng nhập bằng Google.
 * @returns {Promise<void>}
 * @throws Sẽ ném lỗi nếu có vấn đề khi đăng xuất.
 */
export async function signOut() {
  // try {
  //   // Phần Google Sign-In giữ nguyên
  //   const isSignedInWithGoogle = GoogleSignin.hasPreviousSignIn();
  //   if (isSignedInWithGoogle) {
  //     console.log('Đăng xuất khỏi Google Sign-In...');
  //     await GoogleSignin.revokeAccess();
  //     await GoogleSignin.signOut();
  //   }

  //   console.log('Đăng xuất khỏi Firebase Auth...');
  //   await firebaseSignOut(authInstance);
  //   console.log('Đăng xuất hoàn tất.');
  // } catch (error) {
  //   console.error('Lỗi khi đăng xuất:', error);
  //   // Ngay cả khi có lỗi, vẫn thử đăng xuất khỏi Firebase Auth
  //   try {
  //     await firebaseSignOut(authInstance);
  //   } catch (authError) {
  //     console.error('Lỗi khi cố gắng đăng xuất Firebase lần nữa:', authError);
  //   }
  //   throw error;
  // }
}

/**
 * Lấy thông tin người dùng hiện tại đang đăng nhập vào Firebase.
 */
export function getCurrentUser() {
  // return authInstance.currentUser;
  return null;
}

// Lấy UID hiện tại
export function getCurrentUserId() {
  // const user = authInstance.currentUser;
  // return user ? user.uid : null;
  return null;
}
