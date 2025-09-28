import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  Timestamp,
  query,
  where,
  orderBy,
  limit,
  increment
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';
import { v4 as uuidv4 } from 'uuid';
import { User, updateProfile } from 'firebase/auth';
import type { Video, UserProfile, Comment } from '../types';

// Video Services
export const uploadVideo = (
  user: User,
  file: File,
  thumbnailFile: File | null,
  title: string,
  description: string,
  onProgress: (progress: number) => void
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const videoId = uuidv4();
    const storageRef = ref(storage, `videos/${user.uid}/${videoId}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress(progress);
      },
      (error) => {
        console.error('Upload failed:', error);
        reject(error);
      },
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          let thumbnailUrl = `https://picsum.photos/seed/${videoId}/640/360`; // Default thumbnail

          if (thumbnailFile) {
            const thumbnailRef = ref(storage, `thumbnails/${user.uid}/${videoId}`);
            await uploadBytesResumable(thumbnailRef, thumbnailFile);
            thumbnailUrl = await getDownloadURL(thumbnailRef);
          }

          const videoDoc: Omit<Video, 'id'> = {
            title,
            description,
            videoUrl: downloadURL,
            thumbnailUrl,
            userId: user.uid,
            userName: user.displayName || 'Anonymous',
            userPhotoURL: user.photoURL,
            createdAt: Timestamp.now(),
            likes: [],
            likeCount: 0,
            title_lowercase: title.toLowerCase(),
            userName_lowercase: (user.displayName || 'Anonymous').toLowerCase(),
          };
          await addDoc(collection(db, 'videos'), videoDoc);
          resolve();
        } catch (error) {
          console.error('Error creating firestore doc or uploading thumbnail:', error);
          reject(error);
        }
      }
    );
  });
};

export const getVideos = async (): Promise<Video[]> => {
  const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'), limit(20));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
};

export const searchVideos = async (queryString: string): Promise<Video[]> => {
    const lowerCaseQuery = queryString.toLowerCase();
    
    const titleQuery = query(
        collection(db, 'videos'), 
        where('title_lowercase', '>=', lowerCaseQuery), 
        where('title_lowercase', '<=', lowerCaseQuery + '\uf8ff')
    );
    
    const userQuery = query(
        collection(db, 'videos'),
        where('userName_lowercase', '>=', lowerCaseQuery),
        where('userName_lowercase', '<=', lowerCaseQuery + '\uf8ff')
    );

    const [titleSnapshot, userSnapshot] = await Promise.all([
        getDocs(titleQuery),
        getDocs(userQuery)
    ]);
    
    const results = new Map<string, Video>();
    titleSnapshot.forEach(doc => results.set(doc.id, { id: doc.id, ...doc.data() } as Video));
    userSnapshot.forEach(doc => results.set(doc.id, { id: doc.id, ...doc.data() } as Video));

    // Sort results by creation date, newest first
    return Array.from(results.values()).sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
};


export const getVideoById = async (id: string): Promise<Video | null> => {
  const docRef = doc(db, 'videos', id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as Video;
  }
  return null;
};

export const getUserVideos = async (userId: string): Promise<Video[]> => {
    const q = query(collection(db, 'videos'), where("userId", "==", userId), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
}


// User Profile Services
export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
    const docRef = doc(db, 'users', userId);
    const docSnap = await getDoc(docRef);
    if(docSnap.exists()) {
        return docSnap.data() as UserProfile;
    }
    return null;
}

export const completeOnboarding = async (user: User, displayName: string): Promise<void> => {
  // Update Firebase Auth profile
  await updateProfile(user, { displayName });
  // Update Firestore user document
  const userRef = doc(db, 'users', user.uid);
  await updateDoc(userRef, {
    displayName,
    onboardingCompleted: true,
  });
}

// Interaction Services
export const likeVideo = async (videoId: string, userId: string): Promise<void> => {
  const videoRef = doc(db, 'videos', videoId);
  const videoDoc = await getDoc(videoRef);

  if (videoDoc.exists()) {
    const videoData = videoDoc.data();
    if (videoData.likes.includes(userId)) {
      // Unlike
      await updateDoc(videoRef, {
        likes: arrayRemove(userId),
        likeCount: increment(-1)
      });
    } else {
      // Like
      await updateDoc(videoRef, {
        likes: arrayUnion(userId),
        likeCount: increment(1)
      });
    }
  }
};

export const postComment = async (videoId: string, text: string, user: User): Promise<void> => {
    const commentData: Omit<Comment, 'id'> = {
        text,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userPhotoURL: user.photoURL,
        createdAt: Timestamp.now()
    }
    await addDoc(collection(db, 'videos', videoId, 'comments'), commentData);
}

export const getComments = async (videoId: string): Promise<Comment[]> => {
    const q = query(collection(db, 'videos', videoId, 'comments'), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
}

// Subscription Services
export const subscribeToUser = async (currentUserId: string, targetUserId: string): Promise<void> => {
    const currentUserRef = doc(db, 'users', currentUserId);
    const targetUserRef = doc(db, 'users', targetUserId);
    
    await updateDoc(currentUserRef, {
        subscriptions: arrayUnion(targetUserId)
    });
    await updateDoc(targetUserRef, {
        subscribers: arrayUnion(currentUserId)
    });
}

export const unsubscribeFromUser = async (currentUserId: string, targetUserId: string): Promise<void> => {
    const currentUserRef = doc(db, 'users', currentUserId);
    const targetUserRef = doc(db, 'users', targetUserId);
    
    await updateDoc(currentUserRef, {
        subscriptions: arrayRemove(targetUserId)
    });
    await updateDoc(targetUserRef, {
        subscribers: arrayRemove(currentUserId)
    });
}
