// schema.js
const Realm = require('realm');

export class Metadata extends Realm.Object {}
Metadata.schema = {
  name: 'Metadata',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    questionVersion: 'int',
  },
};

export class Question extends Realm.Object {}
Question.schema = {
  name: 'Question',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    questionType: 'int',
    content: 'string',
    img: 'string?',
    option1: 'string?',
    option2: 'string?',
    option3: 'string?',
    option4: 'string?',
    answerIndex: 'int',
    explanation: 'string?',
    typeLicense: 'string[]',
    isHard: {type: 'bool', default: false},
  },
};

export class QuestionType extends Realm.Object {}
QuestionType.schema = {
  name: 'QuestionType',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    type: 'int',
    name: 'string',
    des: 'string',
    total: 'int',
  },
};

//Trạng thái học
export class UserQuestionState extends Realm.Object {}
UserQuestionState.schema = {
  name: 'UserQuestionState',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    userId: 'string', // default: "local"
    questionId: 'objectId',

    isLearned: {type: 'bool', default: false},
    isMarked: {type: 'bool', default: false},
    isWrong: {type: 'bool', default: false},

    lastAnsweredIndex: {type: 'int', default: null, optional: true},
    updatedAt: {type: 'date', default: null, optional: true},
  },
};

//Kết quả từng câu THI
export class UserAnswer extends Realm.Object {}
UserAnswer.schema = {
  name: 'UserAnswer',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    userId: {type: 'string', default: 'local'},
    questionId: 'objectId',
    examSetId: 'objectId',

    selectedIndex: 'int?',
    isCorrect: {type: 'bool', default: false},
    answeredAt: {type: 'date', default: null, optional: true},

    //attemptNumber Tính năng nếu muốn xem lại bài thi cũ
  },
};

export class LicenseType extends Realm.Object {}
LicenseType.schema = {
  name: 'LicenseType',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    code: 'string', // A1, B2, C,...
    name: 'string', // "Hạng A1", "Hạng B2"
    totalQuestions: 'int',
    passingScore: 'int',
    timeLimit: 'int',
  },
};

export class ExamSet extends Realm.Object {}
ExamSet.schema = {
  name: 'ExamSet',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    licenseTypeId: 'objectId', // FK tới LicenseType
    name: 'string', // "Đề số 1", "Đề số 2", ...
    description: 'string?',
    status: 'string', // "pass", "fail", "pending"
  },
};

//Lấy bộ đề theo loại licenseType
export class ExamSetQuestion extends Realm.Object {}
ExamSetQuestion.schema = {
  name: 'ExamSetQuestion',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    examSetId: 'objectId',
    questionId: 'objectId',
    order: 'int',
  },
};

const schemas = [
  Metadata,
  Question,
  QuestionType,
  UserAnswer,
  UserQuestionState,
  LicenseType,
  ExamSet,
  ExamSetQuestion,
];
export default schemas;
