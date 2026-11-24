const photo = (id, width = 1200, height = 1500) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&h=${height}&q=85`

export const currentUser = {
  name: 'you',
  avatar: photo('photo-1534528741775-53994a69daeb', 96, 96),
}

export const stories = [
  { name: 'Camila', avatar: photo('photo-1524504388940-b1c1722653e1', 96, 96) },
  { name: 'Kim', avatar: photo('photo-1534528741775-53994a69daeb', 96, 96) },
  { name: 'Angela', avatar: photo('photo-1529139574466-a303027c1d8b', 96, 96) },
  { name: 'Jackson', avatar: photo('photo-1500648767791-00dcc994a43e', 96, 96) },
  { name: 'Mila', avatar: photo('photo-1531123897727-8f129e1688ce', 96, 96) },
  { name: 'Noah', avatar: photo('photo-1506794778202-cad84cf45f1d', 96, 96) },
]

export const posts = [
  {
    id: 'mika-studio',
    author: 'mika.studio',
    verified: true,
    timestamp: '45 minutes ago',
    avatar: photo('photo-1534528741775-53994a69daeb', 96, 96),
    image: photo('photo-1524504388940-b1c1722653e1'),
    imageAlt: 'Two friends sharing a sunlit portrait',
    caption: 'A little more color, a little less hurry. Keeping this one close.',
    likes: '12.5K',
    comments: '4,568',
    location: 'Lisbon, Portugal',
  },
  {
    id: 'leo-outside',
    author: 'leo.outside',
    verified: false,
    timestamp: '2 hours ago',
    avatar: photo('photo-1500648767791-00dcc994a43e', 96, 96),
    image: photo('photo-1500530855697-b586d89ba3ee'),
    imageAlt: 'A quiet coastal landscape at golden hour',
    caption: 'Took the long way home. Always take the long way home.',
    likes: '8,204',
    comments: '392',
    location: 'Big Sur, California',
  },
  {
    id: 'nina-frames',
    author: 'nina.frames',
    verified: true,
    timestamp: '5 hours ago',
    avatar: photo('photo-1531123897727-8f129e1688ce', 96, 96),
    image: photo('photo-1529139574466-a303027c1d8b'),
    imageAlt: 'A fashion portrait photographed in warm evening light',
    caption: 'Somewhere between the last train and the first coffee.',
    likes: '21.1K',
    comments: '1,036',
    location: 'Tokyo, Japan',
  },
]
