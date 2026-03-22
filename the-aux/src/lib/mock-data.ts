export interface MockUser {
  id: string;
  username: string;
  displayName: string;
  avatar: string;
  bio: string;
  pronouns: string;
  auraColors: string[];
  musicPersonality: string;
  topGenres: string[];
  followers: number;
  following: number;
  ratings: number;
  reviews: number;
  nowPlaying?: { song: string; artist: string; albumArt: string };
}

export interface MockSong {
  id: string;
  title: string;
  artist: string;
  album: string;
  albumArt: string;
  previewUrl?: string;
  duration: number;
  genres: string[];
  vibes: string[];
  avgRating: number;
  totalRatings: number;
  releaseDate: string;
}

export interface MockFeedItem {
  id: string;
  type: "rating" | "shout" | "songDrop" | "songWar" | "list" | "nowPlaying";
  user: MockUser;
  timestamp: Date;
  content: {
    song?: MockSong;
    album?: MockSong;
    rating?: number;
    review?: string;
    shoutText?: string;
    targetUser?: MockUser;
    listTitle?: string;
    listItems?: MockSong[];
    warSongA?: MockSong;
    warSongB?: MockSong;
    votesA?: number;
    votesB?: number;
  };
  reactions: { emoji: string; count: number }[];
  comments: number;
}

export interface MockWar {
  id: string;
  songA: MockSong;
  songB: MockSong;
  votesA: number;
  votesB: number;
  creator: MockUser;
  endsAt: Date;
  totalVotes: number;
}

export interface MockList {
  id: string;
  title: string;
  description: string;
  creator: MockUser;
  items: MockSong[];
  likes: number;
  saves: number;
}

export interface MockCircle {
  id: string;
  name: string;
  vibe: string;
  members: MockUser[];
  maxMembers: number;
  currentPick: MockSong;
  nextPickDate: Date;
}

const albumCovers = [
  "https://picsum.photos/seed/album1/300/300",
  "https://picsum.photos/seed/album2/300/300",
  "https://picsum.photos/seed/album3/300/300",
  "https://picsum.photos/seed/album4/300/300",
  "https://picsum.photos/seed/album5/300/300",
  "https://picsum.photos/seed/album6/300/300",
  "https://picsum.photos/seed/album7/300/300",
  "https://picsum.photos/seed/album8/300/300",
  "https://picsum.photos/seed/album9/300/300",
  "https://picsum.photos/seed/album10/300/300",
  "https://picsum.photos/seed/album11/300/300",
  "https://picsum.photos/seed/album12/300/300",
];

const avatars = [
  "https://picsum.photos/seed/user1/100/100",
  "https://picsum.photos/seed/user2/100/100",
  "https://picsum.photos/seed/user3/100/100",
  "https://picsum.photos/seed/user4/100/100",
  "https://picsum.photos/seed/user5/100/100",
  "https://picsum.photos/seed/user6/100/100",
];

export const mockUsers: MockUser[] = [
  {
    id: "1",
    username: "vibecheck_queen",
    displayName: "Luna ✨",
    avatar: avatars[0],
    bio: "if ur music taste is mid just say that 💅",
    pronouns: "she/her",
    auraColors: ["#8b5cf6", "#ec4899", "#06b6d4"],
    musicPersonality: "The Indie Wanderer 🌿",
    topGenres: ["Indie", "Alternative", "Dream Pop", "Shoegaze", "Folk"],
    followers: 2341,
    following: 891,
    ratings: 342,
    reviews: 87,
    nowPlaying: {
      song: "Pink + White",
      artist: "Frank Ocean",
      albumArt: albumCovers[0],
    },
  },
  {
    id: "2",
    username: "basshead_mike",
    displayName: "Mike 🎧",
    avatar: avatars[1],
    bio: "electronic music is a personality trait, fight me",
    pronouns: "he/him",
    auraColors: ["#06b6d4", "#8b5cf6", "#10b981"],
    musicPersonality: "The Bass Architect 🔊",
    topGenres: ["Electronic", "House", "Techno", "DnB", "Ambient"],
    followers: 5672,
    following: 443,
    ratings: 567,
    reviews: 123,
    nowPlaying: {
      song: "Opus",
      artist: "Eric Prydz",
      albumArt: "https://picsum.photos/seed/opus/300/300",
    },
  },
  {
    id: "3",
    username: "sadgirlautumn",
    displayName: "Mia 🌧️",
    avatar: avatars[2],
    bio: "crying to phoebe bridgers is self care actually",
    pronouns: "she/they",
    auraColors: ["#ec4899", "#6366f1", "#8b5cf6"],
    musicPersonality: "Emotional Architect 💔",
    topGenres: ["Indie Folk", "Sad Pop", "Singer-Songwriter", "Emo", "Acoustic"],
    followers: 1234,
    following: 567,
    ratings: 234,
    reviews: 45,
  },
  {
    id: "4",
    username: "hiphop_historian",
    displayName: "Jaylen 🎤",
    avatar: avatars[3],
    bio: "if you think drake is the GOAT we can't be friends",
    pronouns: "he/him",
    auraColors: ["#f97316", "#ef4444", "#eab308"],
    musicPersonality: "The Crate Digger 🎵",
    topGenres: ["Hip-Hop", "Rap", "R&B", "Soul", "Jazz"],
    followers: 8923,
    following: 234,
    ratings: 891,
    reviews: 234,
    nowPlaying: {
      song: "Money Trees",
      artist: "Kendrick Lamar",
      albumArt: albumCovers[2],
    },
  },
  {
    id: "5",
    username: "pop_maximalist",
    displayName: "Zara 💅",
    avatar: avatars[4],
    bio: "pop music is high art and i will die on this hill",
    pronouns: "she/her",
    auraColors: ["#ec4899", "#d946ef", "#f97316"],
    musicPersonality: "Pop Maximalist 💅",
    topGenres: ["Pop", "Dance Pop", "Electropop", "K-Pop", "Hyperpop"],
    followers: 4567,
    following: 890,
    ratings: 456,
    reviews: 78,
  },
  {
    id: "6",
    username: "rockisnotdead",
    displayName: "Alex 🤘",
    avatar: avatars[5],
    bio: "born in the wrong generation (partially ironic)",
    pronouns: "they/them",
    auraColors: ["#ef4444", "#f97316", "#eab308"],
    musicPersonality: "The Riff Lord 🎸",
    topGenres: ["Rock", "Punk", "Grunge", "Metal", "Post-Punk"],
    followers: 3456,
    following: 678,
    ratings: 678,
    reviews: 156,
  },
];

export const mockSongs: MockSong[] = [
  {
    id: "s1",
    title: "Pink + White",
    artist: "Frank Ocean",
    album: "Blonde",
    albumArt: albumCovers[0],
    duration: 183,
    genres: ["R&B", "Pop"],
    vibes: ["golden hour", "nostalgic", "dreamy"],
    avgRating: 4.7,
    totalRatings: 2341,
    releaseDate: "2016-08-20",
  },
  {
    id: "s2",
    title: "Strobe",
    artist: "deadmau5",
    album: "For Lack of a Better Name",
    albumArt: albumCovers[1],
    duration: 637,
    genres: ["Electronic", "Progressive House"],
    vibes: ["euphoric", "late night drive", "transcendent"],
    avgRating: 4.9,
    totalRatings: 5678,
    releaseDate: "2009-09-22",
  },
  {
    id: "s3",
    title: "Motion Sickness",
    artist: "Phoebe Bridgers",
    album: "Stranger in the Alps",
    albumArt: albumCovers[2],
    duration: 232,
    genres: ["Indie Folk", "Sad Pop"],
    vibes: ["sad girl autumn", "rainy day", "cathartic"],
    avgRating: 4.5,
    totalRatings: 1892,
    releaseDate: "2017-09-22",
  },
  {
    id: "s4",
    title: "Money Trees",
    artist: "Kendrick Lamar",
    album: "good kid, m.A.A.d city",
    albumArt: albumCovers[3],
    duration: 387,
    genres: ["Hip-Hop", "West Coast"],
    vibes: ["main character energy", "windows down", "storytelling"],
    avgRating: 4.8,
    totalRatings: 7823,
    releaseDate: "2012-10-22",
  },
  {
    id: "s5",
    title: "Femininomenon",
    artist: "Chappell Roan",
    album: "The Rise and Fall of a Midwest Princess",
    albumArt: albumCovers[4],
    duration: 195,
    genres: ["Pop", "Electropop"],
    vibes: ["main character energy", "empowering", "unhinged"],
    avgRating: 4.6,
    totalRatings: 3456,
    releaseDate: "2023-09-22",
  },
  {
    id: "s6",
    title: "Apocalypse",
    artist: "Cigarettes After Sex",
    album: "Cigarettes After Sex",
    albumArt: albumCovers[5],
    duration: 287,
    genres: ["Dream Pop", "Ambient"],
    vibes: ["3am thoughts", "melancholy", "intimate"],
    avgRating: 4.4,
    totalRatings: 2567,
    releaseDate: "2017-06-09",
  },
  {
    id: "s7",
    title: "Electric Feel",
    artist: "MGMT",
    album: "Oracular Spectacular",
    albumArt: albumCovers[6],
    duration: 229,
    genres: ["Indie Pop", "Psychedelic"],
    vibes: ["summer vibes", "euphoric", "carefree"],
    avgRating: 4.3,
    totalRatings: 4321,
    releaseDate: "2007-10-02",
  },
  {
    id: "s8",
    title: "Ditto",
    artist: "NewJeans",
    album: "Ditto",
    albumArt: albumCovers[7],
    duration: 186,
    genres: ["K-Pop", "Dance Pop"],
    vibes: ["cottagecore", "nostalgic", "bright"],
    avgRating: 4.2,
    totalRatings: 6789,
    releaseDate: "2022-12-19",
  },
  {
    id: "s9",
    title: "Redbone",
    artist: "Childish Gambino",
    album: "Awaken, My Love!",
    albumArt: albumCovers[8],
    duration: 326,
    genres: ["Funk", "R&B"],
    vibes: ["late night", "groovy", "atmospheric"],
    avgRating: 4.6,
    totalRatings: 5432,
    releaseDate: "2016-11-10",
  },
  {
    id: "s10",
    title: "Running Up That Hill",
    artist: "Kate Bush",
    album: "Hounds of Love",
    albumArt: albumCovers[9],
    duration: 300,
    genres: ["Art Pop", "Synth Pop"],
    vibes: ["villain era", "epic", "timeless"],
    avgRating: 4.8,
    totalRatings: 8901,
    releaseDate: "1985-08-05",
  },
  {
    id: "s11",
    title: "Bags",
    artist: "Clairo",
    album: "Immunity",
    albumArt: albumCovers[10],
    duration: 242,
    genres: ["Bedroom Pop", "Indie"],
    vibes: ["soft", "longing", "warm"],
    avgRating: 4.3,
    totalRatings: 2345,
    releaseDate: "2019-07-12",
  },
  {
    id: "s12",
    title: "On Sight",
    artist: "Kanye West",
    album: "Yeezus",
    albumArt: albumCovers[11],
    duration: 180,
    genres: ["Experimental Hip-Hop", "Industrial"],
    vibes: ["unhinged", "aggressive", "gym arc"],
    avgRating: 4.1,
    totalRatings: 3890,
    releaseDate: "2013-06-18",
  },
  {
    id: "s13",
    title: "Opus",
    artist: "Eric Prydz",
    album: "Opus",
    albumArt: "https://picsum.photos/seed/opus/300/300",
    duration: 558,
    genres: ["Electronic", "Progressive House"],
    vibes: ["euphoric", "transcendent", "late night drive"],
    avgRating: 4.9,
    totalRatings: 6543,
    releaseDate: "2014-10-17",
  },
];

export const vibeOptions = [
  "sad girl autumn 🍂",
  "main character energy ✨",
  "3am thoughts 🌙",
  "gym arc 💪",
  "unhinged roadtrip 🚗",
  "cottagecore 🌿",
  "villain era 🖤",
  "golden hour 🌅",
  "late night drive 🌃",
  "existential crisis 🫠",
  "hot girl walk 💅",
  "healing era 🦋",
  "cozy rainy day 🌧️",
  "euphoric 🌈",
  "nostalgic 📼",
];

export const trendingSearches = [
  "Chappell Roan",
  "Sabrina Carpenter",
  "Tyler the Creator",
  "Billie Eilish",
  "SZA",
  "Kendrick Lamar",
  "Tame Impala",
  "Doja Cat",
];

export const mockFeedItems: MockFeedItem[] = [
  {
    id: "f1",
    type: "rating",
    user: mockUsers[0],
    timestamp: new Date(Date.now() - 1800000),
    content: {
      song: mockSongs[0],
      rating: 4.5,
      review: "this song is the auditory equivalent of a golden hour sunset and i will not elaborate further ✨",
    },
    reactions: [
      { emoji: "🔥", count: 42 },
      { emoji: "🤝", count: 18 },
      { emoji: "💅", count: 7 },
    ],
    comments: 12,
  },
  {
    id: "f2",
    type: "shout",
    user: mockUsers[3],
    timestamp: new Date(Date.now() - 3600000),
    content: {
      shoutText: "just discovered that my uber driver has better music taste than 90% of this app and now i'm reconsidering my entire personality 💀",
    },
    reactions: [
      { emoji: "💀", count: 89 },
      { emoji: "😭", count: 34 },
      { emoji: "🔥", count: 12 },
    ],
    comments: 23,
  },
  {
    id: "f3",
    type: "songDrop",
    user: mockUsers[1],
    timestamp: new Date(Date.now() - 7200000),
    content: {
      song: mockSongs[1],
      targetUser: mockUsers[2],
    },
    reactions: [
      { emoji: "🤝", count: 15 },
      { emoji: "✨", count: 8 },
    ],
    comments: 4,
  },
  {
    id: "f4",
    type: "songWar",
    user: mockUsers[4],
    timestamp: new Date(Date.now() - 14400000),
    content: {
      warSongA: mockSongs[4],
      warSongB: mockSongs[5],
      votesA: 234,
      votesB: 189,
    },
    reactions: [
      { emoji: "⚔️", count: 56 },
      { emoji: "🔥", count: 23 },
    ],
    comments: 45,
  },
  {
    id: "f5",
    type: "list",
    user: mockUsers[2],
    timestamp: new Date(Date.now() - 28800000),
    content: {
      listTitle: "albums that feel like 3am and you can't sleep 🌙",
      listItems: [mockSongs[5], mockSongs[2], mockSongs[10]],
    },
    reactions: [
      { emoji: "😭", count: 67 },
      { emoji: "🤝", count: 34 },
      { emoji: "💅", count: 12 },
    ],
    comments: 19,
  },
  {
    id: "f6",
    type: "rating",
    user: mockUsers[5],
    timestamp: new Date(Date.now() - 43200000),
    content: {
      song: mockSongs[9],
      rating: 5,
      review: "kate bush was doing what needed to be done before any of us were born. this is literally perfection. i'm not accepting criticism at this time.",
    },
    reactions: [
      { emoji: "🔥", count: 123 },
      { emoji: "🤝", count: 67 },
      { emoji: "✨", count: 45 },
    ],
    comments: 34,
  },
  {
    id: "f7",
    type: "nowPlaying",
    user: mockUsers[1],
    timestamp: new Date(Date.now() - 600000),
    content: {
      song: mockSongs[12],
    },
    reactions: [
      { emoji: "🎧", count: 5 },
    ],
    comments: 2,
  },
  {
    id: "f8",
    type: "shout",
    user: mockUsers[4],
    timestamp: new Date(Date.now() - 50000000),
    content: {
      shoutText: "the way i've listened to the same 12 songs for 3 months straight and still added 0 new music... i'm not growing as a person and that's fine 💅",
    },
    reactions: [
      { emoji: "😭", count: 156 },
      { emoji: "💀", count: 89 },
      { emoji: "🤝", count: 34 },
    ],
    comments: 56,
  },
];

export const mockWars: MockWar[] = [
  {
    id: "w1",
    songA: mockSongs[0],
    songB: mockSongs[8],
    votesA: 567,
    votesB: 489,
    creator: mockUsers[0],
    endsAt: new Date(Date.now() + 86400000),
    totalVotes: 1056,
  },
  {
    id: "w2",
    songA: mockSongs[4],
    songB: mockSongs[7],
    votesA: 234,
    votesB: 345,
    creator: mockUsers[4],
    endsAt: new Date(Date.now() + 172800000),
    totalVotes: 579,
  },
  {
    id: "w3",
    songA: mockSongs[3],
    songB: mockSongs[11],
    votesA: 890,
    votesB: 456,
    creator: mockUsers[3],
    endsAt: new Date(Date.now() + 43200000),
    totalVotes: 1346,
  },
  {
    id: "w4",
    songA: mockSongs[12],
    songB: mockSongs[1],
    votesA: 743,
    votesB: 612,
    creator: mockUsers[1],
    endsAt: new Date(Date.now() + 86400000),
    totalVotes: 1355,
  },
];

export const mockLists: MockList[] = [
  {
    id: "l1",
    title: "albums that feel like 3am and you can't sleep 🌙",
    description: "for when the ceiling is the most interesting thing in your life",
    creator: mockUsers[2],
    items: [mockSongs[5], mockSongs[2], mockSongs[10], mockSongs[0]],
    likes: 342,
    saves: 123,
  },
  {
    id: "l2",
    title: "songs for your villain era 🖤",
    description: "main character but make it menacing",
    creator: mockUsers[5],
    items: [mockSongs[9], mockSongs[11], mockSongs[3], mockSongs[6]],
    likes: 567,
    saves: 234,
  },
  {
    id: "l3",
    title: "unhinged roadtrip energy 🚗💨",
    description: "windows down, volume up, no thoughts just vibes",
    creator: mockUsers[1],
    items: [mockSongs[6], mockSongs[4], mockSongs[8], mockSongs[3]],
    likes: 891,
    saves: 345,
  },
];

export const mockCircles: MockCircle[] = [
  {
    id: "c1",
    name: "sad girl book club 📚🌧️",
    vibe: "we cry to phoebe bridgers and discuss our feelings",
    members: [mockUsers[2], mockUsers[0], mockUsers[4]],
    maxMembers: 12,
    currentPick: mockSongs[2],
    nextPickDate: new Date(Date.now() + 259200000),
  },
  {
    id: "c2",
    name: "bass cave 🔊",
    vibe: "electronic music enthusiasts only, no top 40 allowed",
    members: [mockUsers[1], mockUsers[5]],
    maxMembers: 8,
    currentPick: mockSongs[12],
    nextPickDate: new Date(Date.now() + 172800000),
  },
];

export const mockRoasts = [
  {
    id: "r1",
    target: mockUsers[0],
    roaster: mockUsers[3],
    text: "your music taste is what happens when you let a candle store curate your playlist 💀",
    upvotes: 234,
    timestamp: new Date(Date.now() - 3600000),
  },
  {
    id: "r2",
    target: mockUsers[1],
    roaster: mockUsers[4],
    text: "bro thinks listening to 10 minute electronic songs makes him deep. sir this is a wendy's 😭",
    upvotes: 189,
    timestamp: new Date(Date.now() - 7200000),
  },
  {
    id: "r3",
    target: mockUsers[3],
    roaster: mockUsers[0],
    text: "\"hip hop historian\" but your top song is money trees... that's like saying you're a chef because you boil water 🫠",
    upvotes: 312,
    timestamp: new Date(Date.now() - 14400000),
  },
  {
    id: "r4",
    target: mockUsers[4],
    roaster: mockUsers[5],
    text: "pop maximalist? more like pop minimum effort. your playlist is just the Billboard Top 10 on shuffle 💅",
    upvotes: 156,
    timestamp: new Date(Date.now() - 28800000),
  },
];

export const mockNotifications = [
  {
    id: "n1",
    type: "songDrop",
    message: "💌 @basshead_mike sent you a song drop",
    read: false,
    timestamp: new Date(Date.now() - 600000),
  },
  {
    id: "n2",
    type: "reaction",
    message: "🔥 your review got 42 reactions",
    read: false,
    timestamp: new Date(Date.now() - 3600000),
  },
  {
    id: "n3",
    type: "war",
    message: "⚔️ Song War results are in!",
    read: true,
    timestamp: new Date(Date.now() - 7200000),
  },
  {
    id: "n4",
    type: "circle",
    message: "🫂 New pick in sad girl book club",
    read: true,
    timestamp: new Date(Date.now() - 14400000),
  },
  {
    id: "n5",
    type: "follow",
    message: "🤝 @pop_maximalist started following you",
    read: true,
    timestamp: new Date(Date.now() - 28800000),
  },
];
