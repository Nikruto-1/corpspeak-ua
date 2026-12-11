// Narrow checks for obvious emotional duration exaggerations and actor/tense errors.
// This does not replace contextual review or cover every idiom.
const patterns={
uk:{
 emotion:/(?<!\p{L})(?:заїб\p{L}*|заєб\p{L}*|задовба\p{L}*|бля\p{L}*|сука|їбан\p{L}*|єбан\p{L}*|лайно)(?!\p{L})/iu,
 extreme:/(?<![\p{L}\d])(?:100|1000|сто|сотню|тисячу)\s+рок(?:ів|и|у)(?!\p{L})/iu,
 task:/(?<!\p{L})(?:робот\p{L}*|завдан\p{L}*|проєкт\p{L}*|проект\p{L}*|робити|виконуват\p{L}*)(?!\p{L})/iu,
 literal:/(?<!\p{L})(?:гаранті\p{L}*|строк\s+служби|термін\s+служби|експлуатаці\p{L}*|архів\p{L}*|історі\p{L}*|будівл\p{L}*|будин\p{L}*|підприємств\p{L}*|компані\p{L}*|договір\p{L}*|договор\p{L}*|буквально|рівно|фактично|століт\p{L}*)(?!\p{L})/iu,
 done:/(?<!\p{L})(?:ти|ви)\s+(?:вже\s+)?(?:зробив|зробила|зробили|виконав|виконала|виконали|завершив|завершила|завершили)(?!\p{L})/iu,
 bad:/(?<!\p{L})(?:лайно|хрінов\p{L}*|погано|неякісн\p{L}*|жахлив\p{L}*|неправильн\p{L}*)(?!\p{L})/iu,
 past:/(?<!\p{L})(?:виконан\p{L}*|зроблен\p{L}*|результат\p{L}*|якіст\p{L}*|якіс\p{L}*|виконав|виконала|виконали|зробили|зробив|зробила|завершен\p{L}*|недолік\p{L}*|помил\p{L}*)(?!\p{L})/iu,
 future:/(?<!\p{L})(?:виконайте|виконай|зробіть|зроби|виконуйте|виконуй|потрібно\s+виконати|необхідно\s+виконати)(?!\p{L})/iu,
 first:/(?<!\p{L})(?:я|ми|мені|нам|мною|нами|мо[яєїю]|наш\p{L}*)(?!\p{L})/iu,
 author:/(?<!\p{L})(?:я|ми)\s+(?:(?:вже|сам|сама|самі|дуже|давно|також)\s+)*(?:(?:втомився|втомилася|втомилися|змушений|змушена|змушені|мусив|мусила|мусили|маю|маємо|буду|будемо|довго)\s+)*(?:виконуват\p{L}*|робити|переробля\p{L}*|доробля\p{L}*|виконав|виконала|виконали|зробив|зробила|зробили|робив|робила|робили)(?!\p{L})/iu
},
en:{
 emotion:/\b(?:fuck\w*|shit\w*|damn\w*|fed up|sick of|ridiculous)\b/i,
 extreme:/\b(?:100|1000|a hundred|one hundred|a thousand|one thousand)\s+years\b/i,
 task:/\b(?:work|task|job|project|finish|complete|doing)\w*\b/i,
 literal:/\b(?:warrant\w*|lifespan|service life|histor\w*|archive\w*|building\w*|company|contract\w*|documented|actual|literally|centur\w*)\b/i,
 done:/\byou\s+(?:already\s+|have\s+)?(?:did|finished|completed|delivered|submitted|done)\b/i,
 bad:/\b(?:badly|poorly|terrible|awful|shit|crap|bad|incorrectly)\b/i,
 past:/\b(?:completed|delivered|submitted|finished|result\w*|quality|standard\w*|deficien\w*|shortcoming\w*|mistake\w*|you did|you have done)\b/i,
 future:/\b(?:please|kindly|you must|you need to|you should)\s+(?:do|complete|finish|perform)\b/i,
 first:/\b(?:I|we|me|us|my|our)\b/i,
 author:/\b(?:I|we)\s+(?:(?:am|are|was|were|have|had|already|so|very|tired|of|been|forced|to|still|will|must|need)\s+)*(?:do(?:ing|ne)?|did|perform\w*|complet\w*|finish\w*|redo\w*|work\w*)\b/i
}
};
export function contextRewriteIssue(result,input){
 if(input.mode!=='forward')return null;
 const p=input.language==='en'?patterns.en:patterns.uk;
 const source=input.text;
 if(!p.emotion.test(source)||!p.task.test(source))return null;
 const completed=p.done.test(source)&&p.bad.test(source);
 if(p.extreme.test(source)&&!p.literal.test(source)&&p.extreme.test(result))return 'literal_hyperbole';
 if(completed&&p.future.test(result)&&!p.past.test(result))return 'lost_completed_action';
 if(completed&&!p.first.test(source)&&p.author.test(result))return 'invented_author_work';
 return null;
}
