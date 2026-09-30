'use client';

import { createContext, useContext, useEffect, useState } from 'react';

const UserContext = createContext(null);
export const useUser = () => useContext(UserContext);

const Provider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState({
    user: null,
    projects: [],
    researchPapers: [],
    conferences: [],
    achievements: [],
    blogPosts: [],
    teachingExperiences: [],
    awards: [],
    collaborations: [],
    students: [],
    photos: [],
    videos: [],
    photoEvents: [],
    videoEvents: [],
    opinionPieces: []
  });

  const getUserData = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/getAllData');

      if (!res.ok) {
        throw new Error(`Failed to fetch user data (HTTP ${res.status})`);
      }

      const resData = await res.json();
      if (!resData.success) {
        throw new Error(resData.message || 'Data fetch unsuccessful');
      }

      if (resData.data) {
        setUserData(prev => ({
          ...prev,
          ...resData.data
        }));
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      // Ensure fallback profile is present if database or network failed so UI does not hang indefinitely
      setUserData(prev => {
        if (!prev.user) {
          return {
            ...prev,
            user: {
              name: 'Professor Name',
              email: 'professor@university.edu',
              bio: '',
              location: '',
              linkedIn: '',
              profileImage: '',
            }
          };
        }
        return prev;
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getUserData();
  }, []);

  return (
    <UserContext.Provider value={{ userData, setUserData, isLoading, refetchUserData: getUserData }}>
      {children}
    </UserContext.Provider>
  );
};

export default Provider;

