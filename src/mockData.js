export const mockVideo = {
  id: 'vlog',
  title: "English Vlog - Daily Life",
  url: "/vlog.mp4",
  subtitles: [
    { id: 1, start: 0, end: 3.5, en: "Hello, everybody.", zh: "大家好。" },
    { id: 2, start: 4.0, end: 8.5, en: "This week we took another step forward in the pursuit of our goals.", zh: "本周我们在追求目标的道路上又向前迈进了一步。" },
    { id: 3, start: 9.0, end: 14.0, en: "A step towards a comprehensive plan that works for everyone.", zh: "朝着一个适用于所有人的全面计划迈进。" },
    { id: 4, start: 14.5, end: 19.0, en: "But we still have a lot of hard work to do.", zh: "但是我们还有很多艰苦的工作要做。" },
    { id: 5, start: 19.5, end: 24.0, en: "And I need your help to get it done.", zh: "我需要你们的帮助来完成它。" },
    { id: 6, start: 24.5, end: 30.0, en: "Thank you for listening, and have a wonderful weekend.", zh: "感谢大家的聆听，周末愉快。" },
  ]
};

// Downloaded from YouTube via tools/yt-dlp.exe (see download-youtube.md)
export const youtubeVideo = {
  id: 'youtube',
  title: "Me at the zoo - First YouTube Video",
  url: "/youtube.mp4",
  subtitles: [
    { id: 1, start: 0.5, end: 4.5, en: "All right, so here we are in front of the elephants.", zh: "好的，我们现在就站在大象面前。" },
    { id: 2, start: 5.0, end: 10.5, en: "The cool thing about these guys is that they have really, really, really long trunks.", zh: "这些家伙最酷的地方在于它们有非常非常非常长的鼻子。" },
    { id: 3, start: 11.0, end: 13.5, en: "And that's, that's cool.", zh: "这……这很酷。" },
    { id: 4, start: 14.0, end: 17.5, en: "And that's pretty much all there is to say.", zh: "差不多就这些可说的了。" },
  ]
};

export const videos = [mockVideo, youtubeVideo];
