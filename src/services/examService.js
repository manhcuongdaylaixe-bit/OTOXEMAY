import {useQuery, useRealm} from '@realm/react';
import Realm from 'realm';
import {UserAnswer} from 'src/realm/schema';

const {ObjectId} = Realm.BSON;

// Hàm để lưu kết quả thi
export async function saveExamResult(dataBatch = []) {
  const realm = useRealm();
  const userAnswers = [];
  try {
    dataBatch.forEach(answer => {
      userAnswers.push({
        _id: new ObjectId(),
        ...answer,
      });
    });
    realm.write(() => {
      realm.create('ExamResult', userAnswers, Realm.UpdateMode.Never);
    });
    console.log('Kết quả thi đã được lưu.');
  } catch (error) {
    console.error('Lỗi khi lưu kết quả thi:', error);
    throw error;
  }
}

// Hàm để xóa tất cả kết quả thi
export async function deleteAllExamResults() {
  const realm = useRealm();

  try {
    realm.write(() => {
      const resultsToDelete1 = realm.objects('ExamResult');
      // .filtered(
      //   'userId == $0 AND examId == $1',
      //   userIdToDelete,
      //   examIdToDelete,
      // );
      realm.delete(resultsToDelete1);
    });
    console.log('Tất cả kết quả thi đã bị xóa.');
  } catch (error) {
    console.error('Lỗi khi xóa tất cả kết quả thi:', error);
    throw error;
  }
}
