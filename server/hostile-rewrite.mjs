// Conservative guard for hostile direct rewrites. Do not silently "correct" the input.
// A rhetorical ability/request question must not become a bare accusation.
const UK_PROFANITY=/(?<!\p{L})(?:[єе]б[а-яіїєґё]*|за[їіиєе]б[а-яіїєґё]*|бл[яь][а-яіїєґё]*|боять|сука|суки|нах[уy][а-яіїєґё]*|хуй[а-яіїєґё]*|[дд]о?лбо?[а-яіїєґё]*[йї]о?б[а-яіїєґё]*|далбайоб[а-яіїєґё]*|пізд[а-яіїєґё]*|довбо[йї]об[а-яіїєґё]*|дебіл[а-яіїєґё]*|ідіот[а-яіїєґё]*)(?!\p{L})/iu;
const EN_PROFANITY=/\b(?:fuck\w*|shit\w*|asshole\w*|damn\w*|idiot\w*)\b/i;
const UK_REQUEST_SOURCE=/(?<!\p{L})(?:ти|ви)\s+(?:взагалі\s+|хоч\s+|нарешті\s+|хоть\s+|сука\s+|блять\s+|боять\s+)*(?:вмієш|вмієте|умієш|умієте|можеш|можете|здатен|здатна|здатні)(?!\p{L})/iu;
const EN_REQUEST_SOURCE=/\b(?:can|could|would|will|are)\s+you\b|\b(?:do you even know how to|are you able to)\b/i;
const UK_REQUEST_RESULT=/(?:\?|(?<!\p{L})(?:прошу|просимо|будь\s+ласка|будьте\s+ласкаві|пропоную|пропонуємо|необхідно|потрібно|слід|варто|дотримуйтеся|дотримуйтесь|виконуйте|враховуйте|зверніть|перевірте|ознайомтеся|забезпечте|дотримуйся|виконуй|зверни|перевір|забезпеч|очікую|очікуємо)(?!\p{L})|(?:^|[.!]\s*)\s*(?:чи\s+можете|чи\s+можеш|чи\s+зможете|чи\s+зможеш))/iu;
const EN_REQUEST_RESULT=/\?|\b(?:please|kindly|could you|can you|would you|I (?:ask|expect|request)|we (?:ask|expect|request)|you (?:should|need to|must)|it is (?:necessary|important|essential)|make sure|ensure|follow|review|check)\b/i;
const UK_PERSON_ATTACK=/(?<!\p{L})(?:(?:ви|ти)\s+(?:є\s+)?(?:некомпетентн\p{L}*|безглузд\p{L}*|нездатн\p{L}*)|(?:ви|ти)\s+(?:проявляєте|проявляєш|демонструєте|демонструєш|виявляєте|виявляєш)\s+(?:повну\s+)?некомпетентність|(?:ваша|твоя)\s+некомпетентність)(?!\p{L})/iu;
const EN_PERSON_ATTACK=/\b(?:you (?:are|seem) (?:incompetent|stupid|incapable)|you (?:show|display|demonstrate) (?:complete )?incompetence|your incompetence)\b/i;
export function hostileRewriteIssue(result,input) {
  if(input.mode!=='forward')return null;
  const en=input.language==='en';
  const profanity=en?EN_PROFANITY:UK_PROFANITY;
  const source=input.text;
  const hostile=profanity.test(source);
  if(!hostile)return null;
  if((en?EN_REQUEST_SOURCE:UK_REQUEST_SOURCE).test(source)&&!(en?EN_REQUEST_RESULT:UK_REQUEST_RESULT).test(result))return 'lost_request';
  if(input.level===1&&(en?EN_PERSON_ATTACK:UK_PERSON_ATTACK).test(result))return 'personal_attack';
  if(profanity.test(result))return 'profanity';
  return null;
}
