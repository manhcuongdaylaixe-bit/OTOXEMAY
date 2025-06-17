import {Question} from '@myrealm/schema';
import {useQuery} from '@realm/react';
import {RANDOM_ID} from '@utils/constants';
import {useMemo} from 'react';
import Realm from 'realm';
import {useLicense} from './useLicense';
import {useTypeHe} from './useTypeHe';

function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

const getNumberQuestionPerPart = (licenseCode, heValue) => {
  let data = {};
  const criticalCount = heValue === 2 ? 0 : 1; //Công An không có câu điểm liệt
  if (heValue === 1) {
    switch (licenseCode) {
      case 'a1':
        data = {
          chapter1: 8,
          chapter2: 1,
          chapter3: 1,
          chapter4: 0,
          chapter5: 8,
          chapter6: 6,
          criticalCount: criticalCount,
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
          criticalCount: criticalCount,
        };
        break;
      case 'b1':
        data = {
          chapter1: 8,
          chapter2: 1,
          chapter3: 1,
          chapter4: 0,
          chapter5: 8,
          chapter6: 6,
          criticalCount: criticalCount,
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
          criticalCount: criticalCount,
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
          criticalCount: criticalCount,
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
          criticalCount: criticalCount,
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
          criticalCount: criticalCount,
        };
        break;
    }
  } else {
    switch (licenseCode) {
      case 'a1':
      case 'a':
      case 'b1':
        data = {
          chapter1: 6,
          chapter2: 4,
          chapter3: 0,
          chapter4: 4,
          chapter5: 3,
          chapter6: 2,
          chapter7: 1,
          criticalCount: criticalCount,
        };
        break;
      default:
        data = {
          chapter1: 8,
          chapter2: 7,
          chapter3: 1,
          chapter4: 4,
          chapter5: 7,
          chapter6: 2,
          chapter7: 1,
          criticalCount: criticalCount,
        };
        break;
    }
  }

  return data;
};

export const useGeneratedRandomQuestions = isRandomActive => {
  try {
    // 1. Gọi tất cả các hook ở cấp cao nhất
    const licenseCode = useLicense();
    const heValue = useTypeHe();

    const allQuestionsForLicenseType = useQuery(
      {
        type: Question,
        query: collection =>
          collection.filtered(
            '$0 IN typeLicense AND typeHe == $1',
            licenseCode,
            heValue,
          ),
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
      if (heValue === 2) {
        questionObjectsByChapter['chapter7'] = [];
      }
      const finalSelectedQuestionObjects = [];
      const usedQuestionIds = new Set();

      const allCriticalQuestionObjects = [];

      questionCollection.forEach(item => {
        const chapterKey = `chapter${item.questionType}`;
        const questionObj = {
          id: item._id.toJSON(),
          chapter: chapterKey,
          isCritical: !!item.isImportant,
        };

        if (questionObjectsByChapter[chapterKey]) {
          questionObjectsByChapter[chapterKey].push(questionObj);
        }
        if (questionObj.isCritical) {
          allCriticalQuestionObjects.push(questionObj);
        }
      });

      const examStructure = getNumberQuestionPerPart(licenseCode, heValue);

      // Hệ Dân sự mới có câu điểm liệt, Công An không có
      if (heValue === 1) {
        const totalCriticalNeeded = examStructure.criticalCount || 0;
        // --- Xử lý Câu hỏi Điểm liệt ---
        shuffleArray(allCriticalQuestionObjects);
        let criticalSelectedCount = 0;
        for (const criticalQ of allCriticalQuestionObjects) {
          if (criticalSelectedCount >= totalCriticalNeeded) break;
          if (!usedQuestionIds.has(criticalQ.id)) {
            finalSelectedQuestionObjects.push(criticalQ);
            usedQuestionIds.add(criticalQ.id);
            criticalSelectedCount++;
          }
        }
        // --- Kết thúc xử lý Câu hỏi Điểm liệt ---
      }

      // Chọn câu hỏi thường cho từng chương
      for (const chapterKey in examStructure) {
        if (
          (chapterKey === 'criticalCount' && heValue === 1) ||
          !examStructure.hasOwnProperty(chapterKey)
        )
          continue;

        let numTotalQuestionsForChapter = examStructure[chapterKey];
        if (
          !questionObjectsByChapter[chapterKey] ||
          numTotalQuestionsForChapter === 0
        )
          continue;

        let availableNormalInChapter = questionObjectsByChapter[
          chapterKey
        ].filter(q => !q.isCritical && !usedQuestionIds.has(q.id));

        shuffleArray(availableNormalInChapter);

        const selectedFromThisChapter = availableNormalInChapter.slice(
          0,
          numTotalQuestionsForChapter,
        );
        selectedFromThisChapter.forEach(qObj => {
          finalSelectedQuestionObjects.push(qObj);
          usedQuestionIds.add(qObj.id);
        });
      }
      console.log('finalSelectedQuestionObjects', finalSelectedQuestionObjects);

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
        .filter(Boolean);

      return finalOrderedResult;
    }, [isRandomActive, licenseCode, allQuestionsForLicenseType]);

    return generatedQuestions;
  } catch (error) {
    console.error('useGeneratedRandomQuestions error', error);
    return [];
  }
};
