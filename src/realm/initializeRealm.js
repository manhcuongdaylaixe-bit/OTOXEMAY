import RNFS from 'react-native-fs';
import Realm from 'realm';

const realmFileName = 'data.realm';
export const realmPath = `${RNFS.DocumentDirectoryPath}/${realmFileName}`;

//RNFS.DocumentDirectoryPath:  Thư mục riêng của app, dùng để lưu file người dùng hoặc dữ liệu cục bộ. Dữ liệu ở đây không bị xóa khi đóng app.
//RNFS.MainBundlePath (iOS only): Thư mục chứa resource mặc định của app trên iOS (như file .realm, ảnh, v.v). Chỉ đọc.
//RNFS.TemporaryDirectoryPath: Thư mục tạm, hệ thống có thể xóa bất kỳ lúc nào. Không nên dùng để lưu dữ liệu quan trọng.

export const initializeRealm = async () => {
  const folderPath = RNFS.DocumentDirectoryPath;
  const items = await RNFS.readDir(folderPath);
  console.log('> Contents of', folderPath);
  items.forEach(item => {
    console.log(`  - ${item.name}  (${item.isFile() ? 'file' : 'dir'})`);
  });
  try {
    const dbExists = Realm.exists(realmPath);
    if (!dbExists) {
      Realm.copyBundledRealmFiles();
      console.log('Coping compeleted');
    } else {
      console.log('Skip copy data');
    }
  } catch (error) {
    console.error('Error copying Realm file:', error);
  }
};