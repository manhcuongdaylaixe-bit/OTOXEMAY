import Realm from 'realm';

const {ObjectId} = Realm.BSON;

// Hàm để lưu từng câu thi
export async function saveUserAnswerResult(realm, dataBatch = []) {
  if (!dataBatch.length) return;
  try {
    realm.write(() => {
      dataBatch.forEach(answer => {
        realm.create(
          'UserAnswer',
          {
            _id: new ObjectId(),
            userId: 'local',
            ...answer,
          },
          Realm.UpdateMode.Modified,
        );
      });
    });
    console.log('Kết quả thi đã được lưu.');
  } catch (error) {
    console.error('Lỗi khi lưu kết quả thi:', error);
    throw error;
  }
}

// Hàm để lưu kết quả thi
export async function saveExamResult(realm, result = {}) {
  if (!Object.keys(result).length) return;
  const data = {
    _id: new ObjectId(),
    ...result,
    examSetId: new ObjectId(result.examSetId),
  };
  try {
    realm.write(() => {
      realm.create('ExamAttempt', data, Realm.UpdateMode.Modified);
    });
    console.log('Kết quả thi đã được lưu.');
  } catch (error) {
    console.error('Lỗi khi lưu kết quả thi:', error);
    throw error;
  }
}

// Hàm để lưu kết quả học
export async function saveStudyResult(realm, studyResult = {}) {
  if (!Object.keys(studyResult).length) return;
  try {
    console.log('studyResult', studyResult);
    realm.write(() => {
      realm.create('UserQuestionState', studyResult, Realm.UpdateMode.Modified);
    });
    console.log('Kết quả học đã được lưu.');
  } catch (error) {
    console.error('Lỗi khi học kết quả thi:', error);
    throw error;
  }
}

// Hàm để bookmark câu hỏi
export async function saveStudyBookmark(realm, studyResult = {}) {
  if (!Object.keys(studyResult).length) return;
  try {
    realm.write(() => {
      realm.create('UserQuestionState', studyResult, Realm.UpdateMode.Modified);
    });
    console.log('Bookmark đã được lưu.');
  } catch (error) {
    console.error('Lỗi khi lưu Bookmark:', error);
    throw error;
  }
}

// Hàm để xóa tất cả kết quả thi
export async function deleteAllExamResults(realm) {
  try {
    realm.write(() => {
      const resultsToDelete1 = realm.objects('UserAnswer');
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
