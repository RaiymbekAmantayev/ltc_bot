import 'dotenv/config';

const req = (k) => {
  const v = process.env[k];
  if (!v) throw new Error(`Не задана переменная окружения ${k}`);
  return v;
};
const list = (v) => (v || '').split(',').map((s) => s.trim()).filter(Boolean);

export const config = {
  botToken: req('BOT_TOKEN'),
  adminIds: list(process.env.ADMIN_IDS).map(Number).filter(Number.isFinite),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: req('DB_USER'),
    password: process.env.DB_PASSWORD || '',
    database: req('DB_NAME'),
  },
  hh: {
    subdomain: req('HH_SUBDOMAIN'),
    authKey: req('HH_AUTH_KEY'),
    pageSize: Number(process.env.HH_PAGE_SIZE || 500),
  },
  sync: {
    incrementalCron: process.env.SYNC_INCREMENTAL_CRON || '*/10 * * * *',
    // полная — раз в час: инкрементальная не видит смену пользовательских полей (коины и т.п.),
    // HolliHop при этом не меняет Updated ученика. Минута 5 — чтобы не совпадать с */10.
    fullCron: process.env.SYNC_FULL_CRON || '5 * * * *',
    timezone: process.env.TZ_NAME || 'Asia/Almaty',
  },
  broadcast: {
    ratePerSec: Math.max(1, Math.min(30, Number(process.env.BROADCAST_RATE || 20))),
  },
  // по какому ID регистрируются: hh_id (Id ученика) или client_id (ClientId)
  regIdField: process.env.REG_ID_FIELD === 'client_id' ? 'client_id' : 'hh_id',
  web: {
    port: Number(process.env.WEB_PORT || 3000),
    adminPassword: process.env.ADMIN_PASSWORD || '',
    sessionSecret: process.env.SESSION_SECRET || '',
  },
  web: {
    port: Number(process.env.ADMIN_WEB_PORT || 3000),
    password: process.env.ADMIN_WEB_PASSWORD || '',
    secret: process.env.ADMIN_WEB_SECRET || '',
    secureCookie: process.env.ADMIN_WEB_SECURE_COOKIE === '1',
  },
  // страница выгрузок для менторов (/mentor): свои логины, без доступа к рассылкам.
  // Ментор Алматы видит только филиалы MENTOR_ALMATY_BRANCHES, ментор Астаны — все остальные, ОП — все филиалы.
  mentor: {
    accounts: {
      almaty: { login: process.env.MENTOR_ALMATY_LOGIN || 'almaty', password: process.env.MENTOR_ALMATY_PASSWORD || '' },
      astana: { login: process.env.MENTOR_ASTANA_LOGIN || 'astana', password: process.env.MENTOR_ASTANA_PASSWORD || '' },
      op: { login: process.env.MENTOR_OP_LOGIN || 'op', password: process.env.MENTOR_OP_PASSWORD || '' },
    },
    almatyBranches: list(process.env.MENTOR_ALMATY_BRANCHES || 'Сейфуллина'),
    attendanceTestCategory: process.env.MENTOR_ATTENDANCE_TEST_CATEGORY || 'old daily',
    activeStatuses: list(process.env.MENTOR_ACTIVE_STATUSES || 'Занимается,Регистрация,Заморозка'),
    scheduleField: process.env.MENTOR_SCHEDULE_FIELD || 'РАСПИСАНИЕ',
    timeField: process.env.MENTOR_TIME_FIELD || 'ВРЕМЯ ЗАНЯТИЙ',
    callDayField: process.env.MENTOR_CALL_DAY_FIELD || 'День обзвона постоянное',
    callStatusField: process.env.MENTOR_CALL_STATUS_FIELD || 'Статус звонка',
  },
  // LTC API для раздела «Кураторы → Пропуски»: GET /integration-api/absences и POST /integration-api/absence-feedback
  ltc: {
    url: (process.env.LTC_API_URL || '').replace(/\/+$/, ''),
    key: process.env.INTEGRATION_KEY || '',
    absenceStatuses: list(process.env.ABSENCE_STATUSES || 'Дозвон,Недозвон,Перезвонить,Рассылка ушла,Уважительная причина,Без уважительной причины'),
    absenceReasons: list(process.env.ABSENCE_REASONS || 'Болел(а),Семейные обстоятельства,Работа / учёба,Поездка,Забыл(а),Технические проблемы'),
    // для этих статусов причина пропуска обязательна
    reasonRequiredStatuses: list(process.env.REASON_REQUIRED_STATUSES || 'Дозвон'),
  },
  // коины (/coins): ментор входит по ID сотрудника HolliHop и видит учеников, где он ответственный (Assignees);
  // руководители менторов видят всех, весь журнал и ведут список товаров
  coins: {
    field: process.env.COINS_FIELD || 'Коины',
    headIds: list(process.env.COINS_HEAD_IDS || '3718,3795').map(Number).filter(Number.isFinite),
    defaultPassword: process.env.COINS_DEFAULT_PASSWORD || '12345', // пароль при первом входе, пока ментор не сменит свой
  },
  // «Мои звонки» — для выгрузки «14+» (звонки ученикам и родителям)
  moizvonki: {
    url: process.env.MOIZVONKI_URL || '',
    user: process.env.MOIZVONKI_USER || '',
    apiKey: process.env.MOIZVONKI_API_KEY || '',
  },
  allowedStatuses: list(process.env.RECIPIENT_STATUSES),
  // Мини-отчёты родителям после урока: опрос /attendance-api/v1/lessons кабинета (Attendance)
  lessonReports: {
    enabled: process.env.LESSON_REPORTS_ENABLED === '1',
    dryRun: process.env.LESSON_REPORTS_DRY_RUN === '1',          // только лог, без отправки и без отметки «отправлено»
    url: (process.env.ATTENDANCE_API_URL || process.env.LTC_API_URL || '').replace(/\/+$/, ''),
    key: process.env.ATTENDANCE_API_KEY || '',
    cron: process.env.LESSON_REPORTS_CRON || '*/5 * * * *',
    overlapMin: Math.max(1, Number(process.env.LESSON_REPORTS_OVERLAP_MIN || 15)),   // перекрытие окна опроса
    maxAgeDays: Math.max(0, Number(process.env.LESSON_REPORTS_MAX_AGE_DAYS || 2)),  // уроки старше — не отправляем
    excludeBranches: list(process.env.LESSON_REPORTS_EXCLUDE_BRANCHES ?? 'ТЕСТ'),
    ratePerSec: Math.max(1, Math.min(25, Number(process.env.LESSON_REPORTS_RATE || 10))),
  },
};
