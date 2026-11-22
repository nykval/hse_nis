(() => {
  const {cityLabels, stageLabels, verticalLabels, interestLabels, interestGroups} = window.userSchema;
  const geographyLabels = {
    city: {...Object.fromEntries(Object.entries(cityLabels).filter(([key])=>key!=='none')),
      sortavala:'Сортавала', rybinsk:'Рыбинск', dombay:'Домбай', sharm:'Шарм-эль-Шейх'},
    region: {
      moscow_region:'Московская область', leningrad_region:'Ленинградская область',
      krasnodar:'Краснодарский край', altai:'Республика Алтай', karelia:'Республика Карелия',
      kalmykia:'Республика Калмыкия', komi:'Республика Коми', yaroslavl:'Ярославская область',
      murmansk:'Мурманская область', voronezh:'Воронежская область', irkutsk:'Иркутская область',
      perm:'Пермский край', dagestan:'Республика Дагестан', caucasus:'Кавказ',
      goa:'Гоа', bali:'Бали', asia:'Азия', cappadocia:'Каппадокия',
      karachay:'Карачаево-Черкесская Республика', tula_region:'Тульская область',
      tatarstan:'Республика Татарстан', novgorod_region:'Новгородская область',
      vladimir_region:'Владимирская область', lipetsk:'Липецкая область', tver_region:'Тверская область',
      nizhny_region:'Нижегородская область', kaliningrad_region:'Калининградская область',
      moscow_city:'Москва', petersburg_city:'Санкт-Петербург', south_sinai:'Южный Синай',
      novosibirsk_region:'Новосибирская область', sverdlovsk_region:'Свердловская область',
    },
    country: {
      russia:'Россия', turkey:'Турция', egypt:'Египет', thailand:'Таиланд', china:'Китай',
      vietnam:'Вьетнам', armenia:'Армения', montenegro:'Черногория', india:'Индия', indonesia:'Индонезия',
    },
  };
  const geographyFields = {city:'Город', region:'Регион', country:'Страна'};
  const tripStatusLabels = {...stageLabels, none:'Не определён'};
  const cardTypeLabels = {video:'Видео', story:'Сторис', landing:'Лендинг'};
  const materialLabels = {
    promotion:'Акция', guide:'Путеводитель', collection:'Подборка',
    route:'Маршрут', tip:'Совет', instruction:'Инструкция', review:'Обзор',
  };
  const currencyLabels = {
    evergreen:'Без указанного срока', seasonal:'Сезонный материал',
    unverified:'Требует проверки', active:'Актуально', expired:'Срок истёк',
  };
  const fields = ['geography','tripStatuses','topics','cardType','materialType','currency','vertical','createdAt','publishedAt','validUntil'];
  const geographyText = geography => Object.keys(geographyFields).flatMap(level =>
    geography[level].map(key=>geographyLabels[level][key])).join(', ');
  window.cardSchema = {
    fields, geographyLabels, geographyFields, geographyText, tripStatusLabels,
    interestLabels, interestGroups, cardTypeLabels, materialLabels, currencyLabels, verticalLabels,
  };
})();
