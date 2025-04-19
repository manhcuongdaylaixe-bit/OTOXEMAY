// schema.js
const Realm = require('realm');

export class Question extends Realm.Object {}
Question.schema = {
  name: 'Question',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    examSetId: 'objectId',
    content: 'string',
    options: 'string[]',
    answerIndex: 'int',
    explanation: 'string?',
    imageName: 'string?',
  },
};

export class ExamSet extends Realm.Object {}
ExamSet.schema = {
  name: 'ExamSet',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    title: 'string',
    description: 'string?',
  },
};

export class UserAnswer extends Realm.Object {}
UserAnswer.schema = {
  name: 'UserAnswer',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    questionId: 'objectId',
    selectedIndex: 'int',
    answeredAt: 'date',
    examSetId: 'objectId',
  },
};

export class AppSetting extends Realm.Object {}
AppSetting.schema = {
  name: 'AppSetting',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    darkMode: 'bool',
    notificationsEnabled: 'bool',
    soundEnabled: 'bool',
  },
};

export class Metadata extends Realm.Object {}
Metadata.schema = {
  name: 'Metadata',
  primaryKey: '_id',
  properties: {
    _id: 'objectId',
    questionVersion: 'int',
  },
};

const schemas = [Question, ExamSet, UserAnswer, AppSetting, Metadata];
export default schemas;
