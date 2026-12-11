// Targeted contextual idiom hints. The original source is never altered.
// Only match recognizable figurative forms; avoid treating factual durations as idioms.
const rules={
 uk:[
 {id:'deception',pattern:/(?<!\p{L})(?:вод\p{L}*|водит\p{L}*|водиш|водите|водив|водили|повод\p{L}*)\s+(?:(?:мене|нас|його|її|їх|вас)\s+)?за\s+ніс(?!\p{L})/iu,retained:/за\s+ніс(?!\p{L})/iu,hint:'Водити за ніс: вводити в оману; зберегти тривалість або повторюваність дії.'},
 {id:'delay',pattern:/(?<!\p{L})тяг\p{L}*\s+кота\s+за\s+хвіст(?!\p{L})/iu,retained:/кота\s+за\s+хвіст(?!\p{L})/iu,hint:'Тягнути кота за хвіст: безпідставно затягувати справу.'},
 {id:'empty_discussion',pattern:/з\s+(?:пустого|порожнього)\s+в\s+(?:порожнє|пусте)(?!\p{L})/iu,retained:/з\s+(?:пустого|порожнього)\s+в\s+(?:порожнє|пусте)(?!\p{L})/iu,hint:'Переливати з пустого в порожнє: обговорювати без конкретних результатів або нової інформації.'},
 {id:'impression',pattern:/пус\p{L}*\s+пил\s+(?:в|у)\s+очі(?!\p{L})/iu,retained:/пил\s+(?:в|у)\s+очі(?!\p{L})/iu,hint:'Пускати пил в очі: створювати оманливе враження.'},
 {id:'exaggeration',pattern:/роб\p{L}*\s+з\s+мухи\s+слона(?!\p{L})/iu,retained:/з\s+мухи\s+слона(?!\p{L})/iu,hint:'Робити з мухи слона: перебільшувати проблему.'},
 {id:'ignored_feedback',pattern:/(?:як\s+)?об\s+стіну\s+горохом(?!\p{L})/iu,retained:/об\s+стіну\s+горохом(?!\p{L})/iu,hint:'Як об стіну горохом: звернення або зауваження не дають ефекту.'}
 ],
 en:[
 {id:'avoid_point',pattern:/\bbeat(?:s|ing)?\s+around\s+the\s+bush\b/i,retained:/\baround\s+the\s+bush\b/i,hint:'Beating around the bush: avoiding the main point.'},
 {id:'hide_problem',pattern:/\bsweep(?:s|ing)?\b.{0,45}\bunder\s+the\s+rug\b/i,retained:/\bunder\s+the\s+rug\b/i,hint:'Sweeping something under the rug: concealing a problem.'},
 {id:'change_criteria',pattern:/\bmov(?:e|es|ed|ing)\s+the\s+goalposts\b/i,retained:/\bthe\s+goalposts\b/i,hint:'Moving the goalposts: changing the criteria.'},
 {id:'exaggeration',pattern:/\bmak(?:e|es|ing)\s+a\s+mountain\s+out\s+of\s+a\s+molehill\b/i,retained:/\bmountain\s+out\s+of\s+a\s+molehill\b/i,hint:'Making a mountain out of a molehill: exaggerating a problem.'}
 ]
};
const duration={
 uk:{number:/(?<![\p{L}\d])(?:100|1000|сто|сотню|тисячу)\s+рок(?:ів|и|у|ами)(?!\p{L})/iu,action:/(?<!\p{L})(?:тяг\p{L}*|затяг\p{L}*|чека\p{L}*|робити|виконуват\p{L}*|доробля\p{L}*)(?!\p{L})/iu,literal:/(?<!\p{L})(?:гаранті\p{L}*|експлуатаці\p{L}*|архів\p{L}*|історі\p{L}*|заснуван\p{L}*|будівл\p{L}*|будин\p{L}*|століт\p{L}*|буквально|рівно|фактично|строк\s+служби|термін\s+служби)(?!\p{L})/iu,emotion:/(?<!\p{L})(?:заїб\p{L}*|заєб\p{L}*|задовба\p{L}*|бля\p{L}*|сука|лайно|втомився|набрид\p{L}*)(?!\p{L})/iu,hint:'Образне «сто років» у скарзі на затягування означає надмірно тривалий час, а не фактичну кількість років.'},
 en:{number:/\b(?:100|1000|a hundred|one hundred|a thousand|one thousand)\s+years\b/i,action:/\b(?:wait\w*|tak\w*|delay\w*|finish\w*|complet\w*|doing|took)\b/i,literal:/\b(?:warrant\w*|lifespan|service life|histor\w*|archive\w*|building\w*|found\w*|literally|centur\w*|exactly)\b/i,emotion:/\b(?:fuck\w*|shit\w*|damn\w*|fed up|sick of|ridiculous)\b/i,hint:'Figurative a hundred years in a complaint about delay means excessively long, not a measured duration.'}
};
export function idiomHints(input){
 if(!(input.mode==='forward'||(input.mode==='batch'&&input.direction==='forward')))return [];
 const lang=input.language==='en'?'en':'uk',source=input.text,d=duration[lang];
 const found=rules[lang].filter(r=>r.pattern.test(source));
 // Strong evidence of a figurative delay: emotional context or a recognized delay idiom.
 if(d.number.test(source)&&d.action.test(source)&&!d.literal.test(source)&&(d.emotion.test(source)||found.some(r=>r.id==='delay')))found.push({id:'duration',retained:d.number,hint:d.hint});
 return found;
}
export function retainedIdiom(result,input){return idiomHints(input).find(r=>r.retained.test(result))?.id??null;}
