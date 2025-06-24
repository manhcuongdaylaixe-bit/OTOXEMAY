import Realm from 'realm';

const {ObjectId} = Realm.BSON;

// Hàm để lưu từng câu thi
export async function saveUserAnswerResult(realm, dataBatch = []) {
  if (!dataBatch.length) return;
  try {
    realm.write(() => {
      dataBatch.forEach(answer => {
        realm.create('UserAnswer', answer, Realm.UpdateMode.Modified);
      });
    });
    console.log('Kết quả từng câu thi đã được lưu.');
  } catch (error) {
    console.error('Lỗi khi lưu kết quả từng câu thi:', error);
    throw error;
  }
}

// Hàm để lưu kết quả thi
export async function saveExamResult(realm, result = {}) {
  if (!Object.keys(result).length) return;
  try {
    realm.write(() => {
      realm.create('ExamAttempt', result, Realm.UpdateMode.Modified);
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

// Hàm để xóa kết quả thi của từng bài thi
export async function deleteAllUserAnswerByExamId(realm, examAttemptId) {
  if (!examAttemptId) return;
  try {
    realm.write(() => {
      const resultsToDelete1 = realm
        .objects('UserAnswer')
        .filtered('examAttemptId == $0', new ObjectId(examAttemptId));
      realm.delete(resultsToDelete1);
    });
    console.log('Tất cả kết quả thi đã bị xóa.');
  } catch (error) {
    console.error('Lỗi khi xóa tất cả kết quả thi:', error);
    throw error;
  }
}

// Hàm để xóa tất cả kết quả thi
export async function deleteAllData(realm) {
  try {
    realm.write(() => {
      const resultsToDelete1 = realm.objects('UserAnswer');
      const resultsToDelete2 = realm.objects('UserQuestionState');
      const resultsToDelete3 = realm.objects('ExamAttempt');
      realm.delete(resultsToDelete1);
      realm.delete(resultsToDelete2);
      realm.delete(resultsToDelete3);
    });
    console.log('Tất cả kết quả học đã bị xóa.');
  } catch (error) {
    console.error('Lỗi khi xóa tất cả kết quả học:', error);
    throw error;
  }
}

// Hàm để xóa kết quả học của từng chương
export async function deleteQuestionTypeData(realm, idQuestionsToDelete) {
  if (!idQuestionsToDelete.length) throw 'idQuestionsToDelete trống';
  try {
    realm.write(() => {
      idQuestionsToDelete.forEach(questionId => {
        const resultsToDelete = realm
          .objects('UserQuestionState')
          .filtered('questionId == $0', questionId);
        if (!resultsToDelete?.[0]) return;
        realm.delete(resultsToDelete);
      });
    });
    console.log('Tất cả kết quả học của chương này đã bị xóa.');
  } catch (error) {
    console.error('Lỗi khi xóa tất cả kết quả học của chương này:', error);
    throw error;
  }
}
