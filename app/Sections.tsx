import Volunteer from './Volunteer'
import { Icon } from './ui'
import Flight from './Flight'
import { live, demo } from '../lib/site'
const plans = [
  [
    'leaf',
    'Зелёные пространства',
    'Планируем ухаживать за растениями и вместе со специалистами подбирать местные виды для согласованных посадок.',
  ],
  [
    'water',
    'Чистая среда',
    'Хотим проводить уборки в безопасных местах. Опасные отходы оставим специалистам.',
  ],
  [
    'wing',
    'Защита биоразнообразия',
    'Будем учиться замечать места гнездования и другие хрупкие участки, чтобы беречь их во время прогулок.',
  ],
  [
    'book',
    'Экопросвещение',
    'Планируем встречи, где можно обменяться опытом и выбрать полезные привычки для дома и учёбы.',
  ],
]
export default function Sections() {
  return (
    <>
      <div className="chapters">
        <div className="mount" id="flight-root">
          <Flight />
        </div>
        <section id="about" className="block">
          <div className="wrap statement">
            <div>
              <div className="label">О нас</div>
              <h2>
                <span>У природы есть</span> <em>будущее</em>
              </h2>
              <p>
                REBIRTH — инициатива для тех, кто хочет бережно относиться к
                окружающему миру. Мы стремимся объединить людей вокруг простых и
                полезных действий: заботы о зелёных пространствах, сокращения
                отходов и экологического просвещения.
              </p>
            </div>
          </div>
        </section>
        <section id="why" className="block">
          <div className="wrap poem">
            <div className="label">Почему это важно</div>
            <h2>
              Всё живое <em>связано</em>
            </h2>
            <div className="verses">
              {[
                'Полевой цветок даёт нектар бабочке. Перелетая с цветка на цветок, она переносит пыльцу и помогает растениям образовать семена.',
                'Корни удерживают почву. Она впитывает дождевую воду и понемногу отдаёт её растениям.',
                'Когда луг исчезает, опылителям сложнее найти пищу. Загрязнение ручья лишает его обитателей чистой воды. Сохраняя разные места обитания, мы даём многим видам возможность жить рядом.',
              ].map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        </section>
        <section id="initiatives" className="block">
          <div className="wrap">
            <div className="plan-title">
              <div className="label">В планах</div>
              <h2>
                Наши <em>инициативы</em>
              </h2>
            </div>
            <div className="plans">
              {plans.map(([icon, title, copy], index) => (
                <article key={icon}>
                  <div className="serial">
                    0{index + 1}
                    <Icon name={icon} />
                  </div>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section id="help" className="block tint">
          <div className="wrap split">
            <div>
              <div className="label">Как помочь</div>
              <h2>
                Начни <em>с малого</em>
              </h2>
              <p>
                Бери с собой многоразовую сумку, закрывай кран, пока чистишь
                зубы, и оставляй цветы на лугу для опылителей.
              </p>
              <p>
                Если тебе нет 18 лет, попроси родителя или законного
                представителя подать заявку со своими контактами. Участие в
                мероприятиях нужно согласовать с ним.
              </p>
            </div>
            <ol>
              {[
                'Подай заявку',
                'Дождись ответа координатора',
                'Выбери подходящую инициативу',
              ].map((s, i) => (
                <li key={s}>
                  <span>0{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
      <section id="join" className="block">
        <div className="wrap split">
          <div>
            <div className="label">Стать волонтёром</div>
            <h2>
              Стань частью <em>возрождения</em>
            </h2>
            {demo ? (
              <p>
                Приём заявок пока закрыт. Можно познакомиться с формой и выбрать
                способ связи для пробной отправки. Личные данные не нужны.
              </p>
            ) : (
              <>
                <p>
                  Оставь удобный способ связи, чтобы координатор мог рассказать
                  о возможностях участия.
                </p>
                <p>
                  Заявка поступит координатору в личный чат Telegram. За
                  несовершеннолетнего форму заполняет родитель или законный
                  представитель со своими контактами.
                </p>
              </>
            )}
          </div>
          <div
            className="mount"
            id="form-root"
            data-demo={demo}
            data-live={live}
          >
            <Volunteer demo={demo} live={live} />
          </div>
        </div>
      </section>
    </>
  )
}
