
import React from 'react';
import { Link } from 'react-router-dom';
import type { Comment as CommentType } from '../types';

interface CommentProps {
  comment: CommentType;
}

const Comment: React.FC<CommentProps> = ({ comment }) => {
  return (
    <div className="flex items-start space-x-3 py-3">
      <Link to={`/profile/${comment.userId}`}>
        <img
          className="h-10 w-10 rounded-full"
          src={comment.userPhotoURL || `https://picsum.photos/seed/${comment.userId}/40`}
          alt={comment.userName}
        />
      </Link>
      <div className="flex-1">
        <div className="text-sm">
          <Link to={`/profile/${comment.userId}`} className="font-medium text-gray-200 hover:text-white">
            {comment.userName}
          </Link>
          <span className="text-gray-400 ml-2">
            {comment.createdAt?.toDate().toLocaleDateString()}
          </span>
        </div>
        <p className="mt-1 text-gray-300">{comment.text}</p>
      </div>
    </div>
  );
};

export default Comment;
