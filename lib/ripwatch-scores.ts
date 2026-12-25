// Mask mAP50 per video, official RipVIS validation, 19 videos with no known overlap, 640x640 input.
// Source: results/official_val/per_video_640_square.csv in the RipWatch repo.
export const scores: { video: string; view: "drone" | "ground"; score: number }[] = [
 {
  "video": "015",
  "view": "drone",
  "score": 0.995
 },
 {
  "video": "014",
  "view": "drone",
  "score": 0.958
 },
 {
  "video": "001",
  "view": "drone",
  "score": 0.78
 },
 {
  "video": "143",
  "view": "drone",
  "score": 0.758
 },
 {
  "video": "079",
  "view": "drone",
  "score": 0.73
 },
 {
  "video": "137",
  "view": "drone",
  "score": 0.662
 },
 {
  "video": "067",
  "view": "drone",
  "score": 0.61
 },
 {
  "video": "146",
  "view": "drone",
  "score": 0.387
 },
 {
  "video": "012",
  "view": "drone",
  "score": 0.387
 },
 {
  "video": "007",
  "view": "drone",
  "score": 0.264
 },
 {
  "video": "133",
  "view": "drone",
  "score": 0.246
 },
 {
  "video": "109",
  "view": "ground",
  "score": 0.231
 },
 {
  "video": "134",
  "view": "drone",
  "score": 0.227
 },
 {
  "video": "144",
  "view": "drone",
  "score": 0.127
 },
 {
  "video": "128",
  "view": "drone",
  "score": 0.078
 },
 {
  "video": "108",
  "view": "ground",
  "score": 0.02
 },
 {
  "video": "129",
  "view": "ground",
  "score": 0.008
 },
 {
  "video": "072",
  "view": "drone",
  "score": 0.0
 },
 {
  "video": "147",
  "view": "drone",
  "score": 0.0
 }
];
