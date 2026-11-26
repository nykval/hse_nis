(() => {
  const cityLabels = {
    none:'Не определён', moscow:'Москва', petersburg:'Санкт-Петербург', sochi:'Сочи',
    kazan:'Казань', nizhny:'Нижний Новгород', vladimir:'Владимир', yaroslavl:'Ярославль',
    kaliningrad:'Калининград', vyborg:'Выборг', tikhvin:'Тихвин', tula:'Тула',
    veliky_novgorod:'Великий Новгород', murom:'Муром', suzdal:'Суздаль', yelets:'Елец',
    tver:'Тверь', murmansk:'Мурманск', irkutsk:'Иркутск', perm:'Пермь', voronezh:'Воронеж',
    gelendzhik:'Геленджик', krasnodar:'Краснодар', novosibirsk:'Новосибирск', ekaterinburg:'Екатеринбург',
  };
  const stageLabels = { planning:'Планирование', preparation:'Подготовка', on_trip:'В поездке', none:'Не определена' };
  const verticalLabels = { flight:'Самолёт', hotel:'Отель', train:'Поезд', suburban:'Электричка', bus:'Автобус', auto:'Авто', tours:'Туры', none:'Не определена' };
  const ticketVerticals = ['flight','train','bus','suburban'];
  const presaleGroups = [
    ['Билеты', ['all_tickets', ...ticketVerticals]],
    ['Жильё', ['hotel']],
    ['Авто', ['auto']],
    ['Туры', ['tours']],
  ];
  const presaleVerticalLabels = {...verticalLabels, all_tickets:'Все билеты'};
  delete presaleVerticalLabels.none;
  // Profile interests and card topics share the same vocabulary.
  const interestGroups = [
    { id:'purpose', label:'Тип отдыха и цель поездки', values:[
      ['beach','Пляжный отдых'], ['city_break','Городской отдых'],
      ['countryside','Загородный отдых'], ['sightseeing','Экскурсионный отдых'],
      ['health','Оздоровительный отдых'], ['relax','Релакс и перезагрузка'],
      ['business','Деловая поездка'],
    ] },
    { id:'stay', label:'Проживание и удобства', values:[
      ['hotels','Отели'], ['aparthotels','Апарт-отели'],
      ['glamping','Глэмпинги'], ['sanatoriums','Санатории'],
      ['country_houses','Загородные дома'], ['unusual_hotels','Необычные отели'],
      ['spa','SPA'], ['sauna','Баня'], ['pool','Бассейн'],
      ['fireplace','Камин'], ['all_inclusive','«Всё включено»'],
    ] },
    { id:'companions', label:'С кем путешествует', values:[
      ['children','С детьми'], ['couple','Вдвоём'], ['friends','С друзьями'],
      ['solo','В одиночку'], ['with_pet','С питомцем'],
    ] },
    { id:'routes', label:'Маршруты и достопримечательности', values:[
      ['city_walks','Пешие маршруты по городу'], ['road_routes','Автомобильные маршруты'],
      ['day_trips','Поездки на один день'], ['historic_places','Исторические места'],
      ['architecture','Архитектура'], ['viewpoints','Смотровые площадки'],
      ['unusual_places','Необычные городские локации'],
    ] },
    { id:'outdoors', label:'Природа и активности', values:[
      ['mountains','Горы'], ['lakes_waterfalls','Озёра и водопады'],
      ['reserves','Заповедники'], ['hiking','Походы'],
      ['skiing','Горные лыжи и сноуборд'], ['water_activities','Водные активности'],
      ['cycling','Велопрогулки'], ['extreme','Экстремальные развлечения'],
    ] },
    { id:'food', label:'Еда и гастрономия', values:[
      ['local_food','Местная кухня'], ['restaurants','Кафе и рестораны'],
      ['streetfood','Стритфуд'], ['food_markets','Рынки и гастромаркеты'],
      ['wineries','Винодельни'], ['farms_cheese','Фермы и сыроварни'],
      ['tastings','Дегустации'],
    ] },
    { id:'culture', label:'Культура и события', values:[
      ['museums','Музеи'], ['exhibitions','Выставки'], ['theatres','Театры'],
      ['concerts','Концерты'], ['festivals','Фестивали'],
      ['fairs','Ярмарки'], ['sport_events','Спортивные события'],
    ] },
    { id:'occasions', label:'Поводы и сезонные впечатления', values:[
      ['weekends','Выходные'], ['vacation','Отпуск'], ['school_holidays','Каникулы'],
      ['long_holidays','Длинные праздники'], ['birthday','День рождения'],
      ['new_year','Новый год'], ['blossom','Цветение'], ['golden_autumn','Золотая осень'],
      ['indian_summer','Бархатный сезон'], ['wintering','Зимовка'],
    ] },
    { id:'logistics', label:'Транспорт и организация поездки', values:[
      ['getting_there','Как добраться'], ['city_transport','Транспорт в городе'],
      ['transfers','Трансферы'], ['connections','Пересадки'],
      ['terminals','Аэропорты и вокзалы'], ['luggage','Багаж'],
      ['documents','Документы'], ['connectivity','Связь в поездке'],
      ['pet_travel','Путешествие с питомцем'],
    ] },
    { id:'budget', label:'Бюджет и выгода', values:[
      ['budget_travel','Бюджетные поездки'], ['free_places','Бесплатные места и развлечения'],
      ['discounts','Скидки и промокоды'], ['sales','Распродажи'],
      ['early_booking','Раннее бронирование'], ['pay_later','Оплата позже'],
      ['trip_costs','Расходы на поездку'],
    ] },
  ];
  const interestLabels=Object.fromEntries(interestGroups.flatMap(group=>group.values.map(([id,label])=>[id,label])));
  window.userSchema={cityLabels,stageLabels,verticalLabels,ticketVerticals,presaleGroups,presaleVerticalLabels,interestGroups,interestLabels};
})();
