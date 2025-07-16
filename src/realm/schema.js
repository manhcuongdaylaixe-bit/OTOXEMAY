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
    questionType: {type: 'int', indexed: true},
    questionIndex: 'int?',
    typeHe: 'int',
    content: 'string',
    img: 'string?',
    option1: 'string?',
    option2: 'string?',
    option3: 'string?',
    option4: 'string?',
    answerIndex: 'int',
    explanation: 'string?',
    typeLicense: {type: 'list', objectType: 'string', indexed: true},
    isHard: {type: 'bool', default: false},
    isImportant: {type: 'bool', default: false},
    sign1: 'string?',
    sign2: 'string?',
    sign3: 'string?',
    sign4: 'string?',
    hint: 'string?',
  },
};

export class QuestionType extends Realm.Object {}
QuestionType.schema = {
  name: 'QuestionType',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    type: 'int',
    typeHe: 'int',
    name: 'string',
    des: 'string',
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
    questionId: {type: 'objectId', indexed: true},
    licenseCode: {type: 'string', indexed: true},

    isLearned: {type: 'bool', default: false, indexed: true}, // Thêm index
    isMarked: {type: 'bool', default: false, indexed: true}, // Thêm index
    isWrong: {type: 'bool', default: false, indexed: true}, // Thêm index

    lastAnsweredIndex: {type: 'int', default: null, optional: true},
    updatedAt: {type: 'date', default: null, optional: true},
  },
};

export class ExamAttempt extends Realm.Object {}
ExamAttempt.schema = {
  name: 'ExamAttempt',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    userId: {type: 'string'}, // Ai làm
    examSetId: {type: 'objectId', indexed: true, optional: true}, // Làm bộ đề nào
    licenseCode: {type: 'string', indexed: true},

    status: {type: 'string', default: 'none', indexed: true}, // "none", "progress", "pending", "done"
    timeComplete: {type: 'string', default: '00:00'},

    totalCorrect: {type: 'int', default: 0},
    totalWrong: {type: 'int', default: 0},
    totalUnanswered: {type: 'int', default: 0},
    isWrongRequirePoint: {type: 'bool', default: false},

    // Người dùng đang ở câu nào nếu có thể tạm dừng và làm tiếp
    questionPendingIndex: 'int?',
    // Thời gian còn lại khi tạm dừng bài thi (tính bằng giây)
    remainingTimeSeconds: 'int?',
    //Danh sách câu hỏi đề random
    questionIds: {type: 'list', objectType: 'string'},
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
    questionId: {type: 'objectId', indexed: true}, // Thêm index
    examAttemptId: {type: 'objectId', indexed: true}, // Liên kết với ExamAttempt._id
    licenseCode: {type: 'string', indexed: true},

    selectedIndex: 'int?',
    isMarked: {type: 'bool', default: false},
    isWrong: {type: 'bool', default: false},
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
    typeHe: 'int', // 1:Dân sự, 2:Công An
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
    licenseTypeMap: {type: 'list', objectType: 'string', indexed: true},
    typeHe: 'int', // 1:Dân sự, 2:Công An
    name: 'string',
  },
};

//Lấy bộ đề theo loại licenseType
export class ExamSetQuestion extends Realm.Object {}
ExamSetQuestion.schema = {
  name: 'ExamSetQuestion',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    examSetId: {type: 'objectId', indexed: true},
    questionId: 'objectId',
    order: 'int',
    isImportant: {type: 'bool', default: false},
  },
};

//-------Tab tra cứu-------------
export class Fine extends Realm.Object {}
Fine.schema = {
  name: "Fine",
  embedded: true,
  properties: {
    min: "int",
    max: "int",
  },
};

export class Penalty extends Realm.Object {}
Penalty.schema = {
  name: "Penalty",
  embedded: true,
  properties: {
    fine: "Fine",
    points: { type: "int", default: 0 },
    additional: "string?",
  },
};

export class ViolationCase extends Realm.Object {}
ViolationCase.schema = {
  name: "ViolationCase",
  embedded: true,
  properties: {
    description: "string",
    penalties: "Penalty",
  },
};

export class Violation extends Realm.Object {}
Violation.schema = {
  name: "Violation",
  embedded: true,
  properties: {
    violation: "string",
    cases: "ViolationCase[]",
  },
};

export class ViolationCategory extends Realm.Object {}
ViolationCategory.schema = {
  name: "ViolationCategory",
  primaryKey: "_id",
  properties: {
    _id: "objectId",
    name: "string", // Ví dụ: "Làn, vạch kẻ đường", "Nồng độ cồn..."
    vehicleType: "string?", // "oto", "xemay" để phân loại trong tương lai
    violations: "Violation[]",
  },
};

const schemas = [
  Metadata,
  Question,
  QuestionType,
  UserAnswer,
  UserQuestionState,
  LicenseType,
  ExamAttempt,
  ExamSet,
  ExamSetQuestion,

  //Tra cuu
  ViolationCategory,
  Violation,
  ViolationCase,
  Penalty,
  Fine,
];
export default schemas;
