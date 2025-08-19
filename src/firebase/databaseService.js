import firestore from '@react-native-firebase/firestore';
import auth from '@react-native-firebase/auth';

class DatabaseService {
  constructor() {
    this.firestore = firestore();
    this.auth = auth();
  }

  // Collections
  COLLECTIONS = {
    USERS: 'users',
    STUDENTS: 'students',
    TEACHERS: 'teachers', 
    ADMINS: 'admins',
    COURSES: 'courses',
    ENROLLMENTS: 'enrollments',
    EXAMS: 'exams',
    EXAM_RESULTS: 'exam_results',
    NOTIFICATIONS: 'notifications'
  };

  // User Roles
  ROLES = {
    STUDENT: 'student',
    TEACHER: 'teacher', 
    ADMIN: 'admin'
  };

  // Create user profile after registration
  async createUserProfile(userData) {
    try {
      const { uid, role, ...profileData } = userData;
      
      // Create main user document
      const userDoc = {
        uid,
        role,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        isActive: true,
        ...profileData
      };

      // Use batch to ensure atomic operations
      const batch = this.firestore.batch();

      // Create user in main users collection
      const userRef = this.firestore.collection(this.COLLECTIONS.USERS).doc(uid);
      batch.set(userRef, userDoc);

      // Create role-specific document
      switch (role) {
        case this.ROLES.STUDENT:
          const studentRef = this.firestore.collection(this.COLLECTIONS.STUDENTS).doc(uid);
          batch.set(studentRef, {
            ...userDoc,
            enrolledCourses: [],
            examHistory: [],
            totalExams: 0,
            passedExams: 0,
            averageScore: 0,
            learningProgress: 0
          });
          break;

        case this.ROLES.TEACHER:
          const teacherRef = this.firestore.collection(this.COLLECTIONS.TEACHERS).doc(uid);
          batch.set(teacherRef, {
            ...userDoc,
            assignedCourses: [],
            totalStudents: 0,
            specialization: profileData.specialization || '',
            experience: profileData.experience || 0,
            certification: profileData.certification || ''
          });
          break;

        case this.ROLES.ADMIN:
          const adminRef = this.firestore.collection(this.COLLECTIONS.ADMINS).doc(uid);
          batch.set(adminRef, {
            ...userDoc,
            permissions: profileData.permissions || ['manage_users', 'manage_courses', 'view_reports'],
            level: profileData.level || 'super_admin'
          });
          break;
      }

      await batch.commit();
      return userDoc;
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  }

  // Check if user exists by phone number
  async checkUserExistsByPhone(phoneNumber) {
    try {
      const usersSnapshot = await firestore()
        .collection('users')
        .where('phoneNumber', '==', phoneNumber)
        .limit(1)
        .get();

      return !usersSnapshot.empty;
    } catch (error) {
      console.error('Error checking user exists by phone:', error);
      return false;
    }
  }

  // Get user profile by user ID
  async getUserProfile(userId) {
    try {
      const userDoc = await this.firestore
        .collection(this.COLLECTIONS.USERS)
        .doc(uid)
        .get();

      if (!userDoc.exists) {
        throw new Error('User not found');
      }

      const userData = userDoc.data();
      let roleSpecificData = {};

      // Get role-specific data
      switch (userData.role) {
        case this.ROLES.STUDENT:
          const studentDoc = await this.firestore
            .collection(this.COLLECTIONS.STUDENTS)
            .doc(uid)
            .get();
          roleSpecificData = studentDoc.data();
          break;

        case this.ROLES.TEACHER:
          const teacherDoc = await this.firestore
            .collection(this.COLLECTIONS.TEACHERS)
            .doc(uid)
            .get();
          roleSpecificData = teacherDoc.data();
          break;

        case this.ROLES.ADMIN:
          const adminDoc = await this.firestore
            .collection(this.COLLECTIONS.ADMINS)
            .doc(uid)
            .get();
          roleSpecificData = adminDoc.data();
          break;
      }

      return {
        ...userData,
        ...roleSpecificData,
        id: uid
      };
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  }

  // Update user profile
  async updateUserProfile(uid, updateData) {
    try {
      const user = await this.getUserProfile(uid);
      const updates = {
        ...updateData,
        updatedAt: firestore.FieldValue.serverTimestamp()
      };

      const batch = this.firestore.batch();

      // Update main user document
      const userRef = this.firestore.collection(this.COLLECTIONS.USERS).doc(uid);
      batch.update(userRef, updates);

      // Update role-specific document
      let roleRef;
      switch (user.role) {
        case this.ROLES.STUDENT:
          roleRef = this.firestore.collection(this.COLLECTIONS.STUDENTS).doc(uid);
          break;
        case this.ROLES.TEACHER:
          roleRef = this.firestore.collection(this.COLLECTIONS.TEACHERS).doc(uid);
          break;
        case this.ROLES.ADMIN:
          roleRef = this.firestore.collection(this.COLLECTIONS.ADMINS).doc(uid);
          break;
      }

      if (roleRef) {
        batch.update(roleRef, updates);
      }

      await batch.commit();
      return true;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  // Get users by role (Admin & Teacher function)
  async getUsersByRole(role, limit = 50) {
    try {
      let collectionName;
      switch (role) {
        case this.ROLES.STUDENT:
          collectionName = this.COLLECTIONS.STUDENTS;
          break;
        case this.ROLES.TEACHER:
          collectionName = this.COLLECTIONS.TEACHERS;
          break;
        case this.ROLES.ADMIN:
          collectionName = this.COLLECTIONS.ADMINS;
          break;
        default:
          throw new Error('Invalid role');
      }

      const snapshot = await this.firestore
        .collection(collectionName)
        .where('isActive', '==', true)
        .limit(limit)
        .get();

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error('Error getting users by role:', error);
      throw error;
    }
  }

  // Get students for teacher
  async getStudentsForTeacher(teacherId) {
    try {
      // Get teacher's assigned courses
      const teacherDoc = await this.firestore
        .collection(this.COLLECTIONS.TEACHERS)
        .doc(teacherId)
        .get();

      if (!teacherDoc.exists) {
        throw new Error('Teacher not found');
      }

      const teacherData = teacherDoc.data();
      const assignedCourses = teacherData.assignedCourses || [];

      if (assignedCourses.length === 0) {
        return [];
      }

      // Get enrollments for teacher's courses
      const enrollments = await this.firestore
        .collection(this.COLLECTIONS.ENROLLMENTS)
        .where('courseId', 'in', assignedCourses)
        .get();

      const studentIds = enrollments.docs.map(doc => doc.data().studentId);

      if (studentIds.length === 0) {
        return [];
      }

      // Get student details
      const students = [];
      for (const studentId of studentIds) {
        const studentDoc = await this.firestore
          .collection(this.COLLECTIONS.STUDENTS)
          .doc(studentId)
          .get();
        
        if (studentDoc.exists) {
          students.push({
            id: studentDoc.id,
            ...studentDoc.data()
          });
        }
      }

      return students;
    } catch (error) {
      console.error('Error getting students for teacher:', error);
      throw error;
    }
  }

  // Create course (Admin function)
  async createCourse(courseData) {
    try {
      const course = {
        ...courseData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
        isActive: true,
        totalStudents: 0
      };

      const courseRef = await this.firestore
        .collection(this.COLLECTIONS.COURSES)
        .add(course);

      return {
        id: courseRef.id,
        ...course
      };
    } catch (error) {
      console.error('Error creating course:', error);
      throw error;
    }
  }

  // Enroll student in course
  async enrollStudent(studentId, courseId) {
    try {
      const batch = this.firestore.batch();

      // Create enrollment record
      const enrollmentRef = this.firestore.collection(this.COLLECTIONS.ENROLLMENTS).doc();
      batch.set(enrollmentRef, {
        studentId,
        courseId,
        enrolledAt: firestore.FieldValue.serverTimestamp(),
        status: 'active',
        progress: 0
      });

      // Update student's enrolled courses
      const studentRef = this.firestore.collection(this.COLLECTIONS.STUDENTS).doc(studentId);
      batch.update(studentRef, {
        enrolledCourses: firestore.FieldValue.arrayUnion(courseId)
      });

      // Update course's total students
      const courseRef = this.firestore.collection(this.COLLECTIONS.COURSES).doc(courseId);
      batch.update(courseRef, {
        totalStudents: firestore.FieldValue.increment(1)
      });

      await batch.commit();
      return true;
    } catch (error) {
      console.error('Error enrolling student:', error);
      throw error;
    }
  }

  // Save exam result
  async saveExamResult(examResultData) {
    try {
      const { studentId, examId, score, answers, ...otherData } = examResultData;

      const result = {
        studentId,
        examId,
        score,
        answers,
        completedAt: firestore.FieldValue.serverTimestamp(),
        ...otherData
      };

      const batch = this.firestore.batch();

      // Save exam result
      const resultRef = this.firestore.collection(this.COLLECTIONS.EXAM_RESULTS).doc();
      batch.set(resultRef, result);

      // Update student statistics
      const studentRef = this.firestore.collection(this.COLLECTIONS.STUDENTS).doc(studentId);
      batch.update(studentRef, {
        examHistory: firestore.FieldValue.arrayUnion(resultRef.id),
        totalExams: firestore.FieldValue.increment(1),
        passedExams: score >= 80 ? firestore.FieldValue.increment(1) : firestore.FieldValue.increment(0)
      });

      await batch.commit();
      return {
        id: resultRef.id,
        ...result
      };
    } catch (error) {
      console.error('Error saving exam result:', error);
      throw error;
    }
  }

  // Check user permissions
  hasPermission(userRole, requiredPermission) {
    const permissions = {
      [this.ROLES.ADMIN]: [
        'manage_users',
        'manage_courses', 
        'manage_teachers',
        'manage_students',
        'view_reports',
        'manage_exams',
        'send_notifications'
      ],
      [this.ROLES.TEACHER]: [
        'manage_students',
        'view_student_progress',
        'create_exams',
        'view_exam_results',
        'send_student_notifications'
      ],
      [this.ROLES.STUDENT]: [
        'take_exams',
        'view_own_progress',
        'view_own_results'
      ]
    };

    return permissions[userRole]?.includes(requiredPermission) || false;
  }

  // Get dashboard data based on role
  async getDashboardData(userId, role) {
    try {
      switch (role) {
        case this.ROLES.STUDENT:
          return await this.getStudentDashboard(userId);
        case this.ROLES.TEACHER:
          return await this.getTeacherDashboard(userId);
        case this.ROLES.ADMIN:
          return await this.getAdminDashboard(userId);
        default:
          throw new Error('Invalid role');
      }
    } catch (error) {
      console.error('Error getting dashboard data:', error);
      throw error;
    }
  }

  // Student dashboard data
  async getStudentDashboard(studentId) {
    try {
      const student = await this.getUserProfile(studentId);
      
      // Get recent exam results
      const recentResults = await this.firestore
        .collection(this.COLLECTIONS.EXAM_RESULTS)
        .where('studentId', '==', studentId)
        .orderBy('completedAt', 'desc')
        .limit(5)
        .get();

      return {
        profile: student,
        recentExams: recentResults.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })),
        totalExams: student.totalExams || 0,
        passedExams: student.passedExams || 0,
        averageScore: student.averageScore || 0,
        learningProgress: student.learningProgress || 0
      };
    } catch (error) {
      console.error('Error getting student dashboard:', error);
      throw error;
    }
  }

  // Teacher dashboard data
  async getTeacherDashboard(teacherId) {
    try {
      const teacher = await this.getUserProfile(teacherId);
      const students = await this.getStudentsForTeacher(teacherId);
      
      return {
        profile: teacher,
        totalStudents: students.length,
        students: students.slice(0, 10), // Recent 10 students
        assignedCourses: teacher.assignedCourses || [],
        recentActivity: [] // Can add recent student activities
      };
    } catch (error) {
      console.error('Error getting teacher dashboard:', error);
      throw error;
    }
  }

  // Admin dashboard data
  async getAdminDashboard(adminId) {
    try {
      const admin = await this.getUserProfile(adminId);
      
      // Get counts
      const [studentsSnapshot, teachersSnapshot, coursesSnapshot] = await Promise.all([
        this.firestore.collection(this.COLLECTIONS.STUDENTS).where('isActive', '==', true).get(),
        this.firestore.collection(this.COLLECTIONS.TEACHERS).where('isActive', '==', true).get(),
        this.firestore.collection(this.COLLECTIONS.COURSES).where('isActive', '==', true).get()
      ]);

      return {
        profile: admin,
        totalStudents: studentsSnapshot.size,
        totalTeachers: teachersSnapshot.size,
        totalCourses: coursesSnapshot.size,
        recentUsers: [], // Can add recent registrations
        systemStats: {
          activeUsers: studentsSnapshot.size + teachersSnapshot.size,
          totalExams: 0 // Can calculate
        }
      };
    } catch (error) {
      console.error('Error getting admin dashboard:', error);
      throw error;
    }
  }
}

export default new DatabaseService();
