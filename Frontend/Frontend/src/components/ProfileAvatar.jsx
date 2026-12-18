import profileImage from '../assets/rahul-more.png'

export default function ProfileAvatar({ className, alt = 'Rahul More' }) {
  return <img className={className} src={profileImage} alt={alt} />
}
