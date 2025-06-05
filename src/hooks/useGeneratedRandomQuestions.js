import {Question} from '@myrealm/schema';
import {useQuery} from '@realm/react';
import {RANDOM_ID} from '@utils/constants';
import {useMemo} from 'react';
import Realm from 'realm';
import {useLicense} from './useLicense';

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

const getNumberQuestionPerPart = licenseCode => {
  let data = {};

  switch (licenseCode) {
    case 'a1':
      data = {
        chapter1: 8,
        chapter2: 1,
        chapter3: 0,
        chapter4: 1,
        chapter5: 8,
        chapter6: 6,
        criticalCount: 1,
      };
      break;
    case 'a':
      data = {
        chapter1: 8,
        chapter2: 1,
        chapter3: 1,
        chapter4: 0,
        chapter5: 8,
        chapter6: 6,
        criticalCount: 1,
      };
      break;
    case 'b1':
      data = {
        chapter1: 8,
        chapter2: 1,
        chapter3: 0,
        chapter4: 1,
        chapter5: 8,
        chapter6: 6,
        criticalCount: 1,
      };
      break;
    case 'b':
      data = {
        chapter1: 8,
        chapter2: 1,
        chapter3: 1,
        chapter4: 1,
        chapter5: 9,
        chapter6: 9,
        criticalCount: 1,
      };
      break;
    case 'c1':
      data = {
        chapter1: 10,
        chapter2: 1,
        chapter3: 2,
        chapter4: 1,
        chapter5: 10,
        chapter6: 10,
        criticalCount: 1,
      };
      break;
    case 'c':
      data = {
        chapter1: 10,
        chapter2: 1,
        chapter3: 2,
        chapter4: 1,
        chapter5: 14,
        chapter6: 11,
        criticalCount: 1,
      };
      break;

    default:
      data = {
        chapter1: 10,
        chapter2: 1,
        chapter3: 2,
        chapter4: 1,
        chapter5: 16,
        chapter6: 14,
        criticalCount: 1,
      };
      break;
  }
  return data;
};

// export const useGeneratedRandomQuestions = isRandomActive => {
//   if (isRandomActive === RANDOM_ID) return [];

//   const licenseCode = useLicense();
//   const questionCollection = useQuery(
//     {
//       type: Question,
//       query: collection =>
//         collection.filtered('$0 IN typeLicense', licenseCode),
//     },
//     [licenseCode],
//   );

//   const questionIdsByChapter = {};
//   for (let i = 1; i <= 6; i++) {
//     questionIdsByChapter[`chapter${i}`] = questionCollection
//       .filtered(`questionType == '${i}'`)
//       .map(item => {
//         return {id: item._id.toJSON()};
//       });
//   }
//   const examStructure = getNumberQuestionPerPart(licenseCode);

//   const finalSelectedIds = [];
//   let allUsedIds = new Set();
//   //TODO: thêm id câu điểm liệt

//   for (const chapterName in examStructure) {
//     const numQuestionsToSelect = examStructure[chapterName];
//     if (!questionIdsByChapter[chapterName]) continue;

//     //Kiểm tra xem ID câu điểm liệt đã tồn tại chưa
//     let availableIdsInChapter = questionIdsByChapter[chapterName].filter(
//       id => !allUsedIds.has(id),
//     );

//     // Xáo trộn mảng ID của chương hiện tại
//     shuffleArray(availableIdsInChapter);

//     const selectedIdsFromChapter = availableIdsInChapter.slice(
//       0,
//       numQuestionsToSelect,
//     );
//     selectedIdsFromChapter.forEach(id => {
//       finalSelectedIds.push(id);
//       allUsedIds.add(id);
//     });
//     console.log(
//       `Đã chọn ${selectedIdsFromChapter.length} câu từ ${chapterName}:`,
//       selectedIdsFromChapter,
//     );
//   }
//   const oidQuestions = finalSelectedIds.map(
//     item => new Realm.BSON.ObjectId(item.id),
//   );
//   const questionResult = questionCollection.filtered('_id IN $0', oidQuestions);

//   return questionResult;
// };

export const useGeneratedRandomQuestions = isRandomActive => {
  try {
    // 1. Gọi tất cả các hook ở cấp cao nhất
    const licenseCode = useLicense();

    const allQuestionsForLicenseType = useQuery(
      {
        type: Question,
        query: collection =>
          collection.filtered('$0 IN typeLicense', licenseCode),
      },
      [licenseCode],
    );

    // 2. Toàn bộ logic tính toán được bọc trong useMemo
    const generatedQuestions = useMemo(() => {
      if (
        isRandomActive === RANDOM_ID ||
        !licenseCode ||
        !allQuestionsForLicenseType ||
        allQuestionsForLicenseType.length === 0
      ) {
        return [];
      }

      const questionCollection = allQuestionsForLicenseType;

      // Phân loại câu hỏi vào từng chương và đánh dấu điểm liệt
      const questionObjectsByChapter = {
        chapter1: [],
        chapter2: [],
        chapter3: [],
        chapter4: [],
        chapter5: [],
        chapter6: [],
      };
      const allCriticalQuestionObjects = [];

      questionCollection.forEach(item => {
        const chapterKey = `chapter${item.questionType}`;
        const questionObj = {
          id: item._id.toJSON(),
          chapter: chapterKey,
          isCritical: !!item.isCritical,
        };

        if (questionObjectsByChapter[chapterKey]) {
          questionObjectsByChapter[chapterKey].push(questionObj);
        }
        if (questionObj.isCritical) {
          allCriticalQuestionObjects.push(questionObj);
        }
      });

      const examStructure = getNumberQuestionPerPart(licenseCode);
      const totalCriticalNeeded = examStructure.criticalCount || 0;

      const finalSelectedQuestionObjects = [];
      const usedQuestionIds = new Set();

      // --- Xử lý Câu hỏi Điểm liệt (TODO cần hoàn thiện) ---
      // shuffleArray(allCriticalQuestionObjects);
      // let criticalSelectedCount = 0;
      // for (const criticalQ of allCriticalQuestionObjects) {
      //   if (criticalSelectedCount >= totalCriticalNeeded) break;
      //   if (!usedQuestionIds.has(criticalQ.id)) {
      //     finalSelectedQuestionObjects.push(criticalQ);
      //     usedQuestionIds.add(criticalQ.id);
      //     criticalSelectedCount++;
      //   }
      // }
      // --- Kết thúc xử lý Câu hỏi Điểm liệt ---

      // Chọn câu hỏi thường cho từng chương
      for (const chapterKey in examStructure) {
        if (
          chapterKey === 'criticalCount' ||
          !examStructure.hasOwnProperty(chapterKey)
        )
          continue;

        let numTotalQuestionsForChapter = examStructure[chapterKey];
        if (
          !questionObjectsByChapter[chapterKey] ||
          numTotalQuestionsForChapter === 0
        )
          continue;

        let criticalsAlreadySelectedInThisChapter = 0;
        finalSelectedQuestionObjects.forEach(sq => {
          if (sq.isCritical && sq.chapter === chapterKey) {
            criticalsAlreadySelectedInThisChapter++;
          }
        });

        let numNormalToSelect =
          numTotalQuestionsForChapter - criticalsAlreadySelectedInThisChapter;
        if (numNormalToSelect <= 0) continue;

        let availableNormalInChapter = questionObjectsByChapter[
          chapterKey
        ].filter(q => !q.isCritical && !usedQuestionIds.has(q.id));

        shuffleArray(availableNormalInChapter);

        const selectedFromThisChapter = availableNormalInChapter.slice(
          0,
          numNormalToSelect,
        );
        selectedFromThisChapter.forEach(qObj => {
          finalSelectedQuestionObjects.push(qObj);
          usedQuestionIds.add(qObj.id);
        });
      }

      if (finalSelectedQuestionObjects.length === 0) {
        return [];
      }
      const oids = finalSelectedQuestionObjects.map(
        item => new Realm.BSON.ObjectId(item.id),
      );
      const realmResult = questionCollection.filtered('_id IN $0', oids);

      // Sắp xếp lại kết quả từ Realm theo thứ tự đã xáo trộn của finalSelectedQuestionObjects
      // vì query 'IN' không đảm bảo thứ tự.
      const questionMap = new Map();
      realmResult.forEach(q => questionMap.set(q._id.toJSON(), q));

      const finalOrderedResult = finalSelectedQuestionObjects
        .map(item => questionMap.get(item.id))
        .filter(Boolean); // Lọc bỏ các item có thể là undefined nếu có lỗi không khớp ID
      console.log('finalOrderedResult', finalOrderedResult);
      return finalOrderedResult;
    }, [isRandomActive, licenseCode, allQuestionsForLicenseType]);

    return generatedQuestions;
  } catch (error) {
    console.error('useGeneratedRandomQuestions error', error);
    return [];
  }
};
