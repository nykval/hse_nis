// Titles and preview annotations are the evidence for these labels.
// Each row gives a material type and exact topic IDs in active export order.
(() => {
  const rows = [
    ['review','lakes_waterfalls'],                              // 001 Розовое озеро
    ['guide','city_break city_walks architecture'],
    ['guide','city_break city_walks architecture'],
    ['guide','city_break sightseeing'],
    ['review','mountains sightseeing'],
    ['review','mountains hiking'],
    ['instruction','trip_costs'],
    ['review','city_break architecture'],
    ['guide','local_food'],
    ['guide','city_break sightseeing'],
    ['review','sightseeing'],                                  // 011 Киты
    ['guide','city_break sightseeing'],
    ['review','sightseeing'],
    ['guide','sightseeing'],
    ['review','lakes_waterfalls sightseeing'],
    ['review','viewpoints hiking'],
    ['route','day_trips city_walks'],
    ['collection','hotels sauna relax'],
    ['collection','hotels weekends'],
    ['collection','hotels unusual_hotels'],
    ['collection','wineries'],
    ['promotion','city_break hotels discounts'],
    ['promotion','beach sales'],
    ['collection','unusual_hotels countryside'],
    ['promotion','hotels pool discounts'],
    ['promotion','hotels beach discounts'],
    ['collection','hotels viewpoints'],
    ['promotion','hotels children discounts'],
    ['promotion','hotels pool discounts'],
    ['guide','sightseeing'],
    ['guide','water_activities'],
    ['guide','unusual_places sightseeing'],
    ['promotion','hotels historic_places discounts'],
    ['promotion','hotels discounts'],
    ['guide','getting_there'],
    ['collection','unusual_hotels'],
    ['collection','hotels beach'],
    ['collection','hotels countryside'],
    ['tip','budget_travel'],
    ['instruction','trip_costs'],
    ['instruction','getting_there'],
    ['tip','discounts'],
    ['collection','hotels skiing'],
    ['promotion','hotels discounts'],
    ['promotion','unusual_hotels discounts'],
    ['collection','sightseeing'],
    ['route','city_walks historic_places'],
    ['collection','hotels beach'],
    ['tip','getting_there'],
    ['route','city_walks sightseeing'],
    ['collection','beach documents'],
    ['collection','hotels beach mountains'],
    ['promotion','hotels discounts'],
    ['guide','unusual_places city_walks'],
    ['collection','children water_activities'],
    ['guide','beach sightseeing'],
    ['tip','budget_travel'],
    ['guide','city_break sightseeing'],
    ['collection','hotels countryside'],
    ['guide','city_break sightseeing'],
    ['guide','city_walks restaurants'],
    ['review','blossom sightseeing'],
    ['review','city_break architecture'],
    ['guide','weekends sightseeing'],
    ['review','mountains architecture sightseeing'],
    ['guide','city_break local_food'],
    ['review','sightseeing'],
    ['review','mountains sightseeing'],
    ['review','countryside sightseeing'],
    ['review','mountains sightseeing'],
    ['review','sightseeing'],
    ['review','beach'],
    ['collection','hotels budget_travel'],
    ['route','city_walks local_food'],
    ['guide','restaurants'],
    ['review','mountains sightseeing'],
    ['review','museums unusual_places'],
    ['route','new_year city_walks'],
    ['route','city_walks'],
    ['collection','mountains hiking extreme'],
    ['review','restaurants'],
    ['tip','getting_there'],
    ['review','beach'],
    ['review','restaurants'],
    ['review','sightseeing'],
    ['review','beach'],
    ['guide','city_break sightseeing'],
    ['review','beach water_activities'],
    ['review','skiing'],
    ['review','restaurants'],
    ['route','road_routes'],
    ['review','unusual_hotels'],
    ['review','unusual_hotels'],
    ['review',''],                                            // 094 Экипировка — вне справочника
    ['review','restaurants'],
    ['review','historic_places architecture'],
    ['review','city_break architecture'],
    ['tip','pet_travel with_pet terminals'],
    ['route','cycling getting_there'],
    ['review','festivals'],
  ];

  const hierarchy = {
    moscow:'city/moscow region/moscow_city country/russia', moscow_region:'region/moscow_region country/russia',
    petersburg:'city/petersburg region/petersburg_city country/russia', leningrad_region:'region/leningrad_region country/russia',
    vyborg:'city/vyborg region/leningrad_region country/russia',
    tikhvin:'city/tikhvin region/leningrad_region country/russia',
    sochi:'city/sochi region/krasnodar country/russia', krasnodar:'region/krasnodar country/russia',
    gelendzhik:'city/gelendzhik region/krasnodar country/russia',
    altai:'region/altai country/russia', karelia:'region/karelia country/russia',
    kalmykia:'region/kalmykia country/russia', komi:'region/komi country/russia',
    yaroslavl:'region/yaroslavl country/russia', tula:'city/tula region/tula_region country/russia',
    kazan:'city/kazan region/tatarstan country/russia', murmansk:'region/murmansk country/russia',
    veliky_novgorod:'city/veliky_novgorod region/novgorod_region country/russia',
    voronezh:'region/voronezh country/russia', irkutsk:'region/irkutsk country/russia',
    perm:'region/perm country/russia', vladimir:'city/vladimir region/vladimir_region country/russia',
    yelets:'city/yelets region/lipetsk country/russia', tver:'city/tver region/tver_region country/russia',
    nizhny:'city/nizhny region/nizhny_region country/russia', murom:'city/murom region/vladimir_region country/russia',
    suzdal:'city/suzdal region/vladimir_region country/russia', caucasus:'region/caucasus',
    dagestan:'region/dagestan country/russia', dombay:'city/dombay region/karachay country/russia',
    kaliningrad:'city/kaliningrad region/kaliningrad_region country/russia',
    goa:'region/goa country/india', bali:'region/bali country/indonesia', asia:'region/asia',
    rybinsk:'city/rybinsk region/yaroslavl country/russia',
    yaroslavl_city:'city/yaroslavl region/yaroslavl country/russia',
    sortavala:'city/sortavala region/karelia country/russia',
    sharm:'city/sharm region/south_sinai country/egypt', cappadocia:'region/cappadocia country/turkey',
    novosibirsk:'city/novosibirsk region/novosibirsk_region country/russia',
    ekaterinburg:'city/ekaterinburg region/sverdlovsk_region country/russia',
  };
  const regionCountries = Object.fromEntries(Object.values(hierarchy).flatMap(path => {
    const region=path.match(/region\/(\S+)/)?.[1];
    const country=path.match(/country\/(\S+)/)?.[1];
    return region && country ? [[region,country]] : [];
  }));
  function completeDestination({city='',region='',country=''}) {
    const path = city==='yaroslavl' ? hierarchy.yaroslavl_city
      : (city==='krasnodar' ? 'city/krasnodar region/krasnodar country/russia' : hierarchy[city]);
    region ||= path?.match(/region\/(\S+)/)?.[1] || '';
    country ||= regionCountries[region] || path?.match(/country\/(\S+)/)?.[1] || '';
    return {city,region,country};
  }
  function geographyPlaces({city,region,country}) {
    const cities=city.map(value=>completeDestination({city:value}));
    const regions=region.filter(value=>!cities.some(place=>place.region===value))
      .map(value=>completeDestination({region:value}));
    const places=[...cities,...regions];
    return [...places,...country.filter(value=>!places.some(place=>place.country===value))
      .map(value=>completeDestination({country:value}))];
  }
  const places = {3:['sortavala'],8:['rybinsk'],49:['rybinsk'],56:['sharm'],60:['yaroslavl_city'],92:['cappadocia']};
  const verticals = {14:['tours'],18:['hotel'],19:['hotel'],20:['hotel'],24:['hotel'],27:['hotel'],
    36:['hotel'],37:['hotel'],44:['train','hotel'],48:['hotel'],52:['hotel'],59:['hotel'],
    73:['hotel'],91:['auto']};
  const statuses = {explore:'planning',plan:'planning',booked:'preparation',on_trip:'on_trip',after:'none'};

  function geographyFromPlaces(destinations) {
    const geography = {city:[], region:[], country:[]};
    for (const key of destinations) {
      for (const entry of (hierarchy[key] || ('country/'+key)).split(' ')) {
        const [level,value]=entry.split('/');
        if (!geography[level].includes(value)) geography[level].push(value);
      }
    }
    return geography;
  }

  function fromAnnotation(label, type) {
    const [materialType, topics] = rows[label.id - 1];
    return {
      geography: geographyFromPlaces(places[label.id] || label.destinations),
      tripStatuses: [...new Set(label.stages.map(stage=>statuses[stage]))].filter(Boolean),
      topics: topics ? topics.split(' ') : [],
      cardType: type === 'Видео' ? 'video' : 'story',
      materialType,
      currency: label.currency.kind==='time_sensitive' ? 'unverified'
        : label.currency.kind==='seasonal' ? 'seasonal' : 'evergreen',
      createdAt: label.createdAt || '',
      publishedAt: label.publishedAt || '',
      validUntil: label.currency.validUntil || '',
      vertical: [...(verticals[label.id] || [label.signal || 'none'])],
    };
  }

  window.cardFields = {fromAnnotation, geographyFromPlaces, geographyPlaces, completeDestination};
})();
