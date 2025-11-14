
module 0x0::weather_oracle{
    use std::string::String;
    use sui::package;
    use sui::dynamic_object_field as dof;
    // use 0x0::weather_oracle::CityWeatherOracle;
    // use std::option;
    // use sui::dynamic_field;
    // use 0x0::weather_oracle::CityWeatherOracle;
    // use sui::zklogin_verified_id::delete;
    // use std::delete;
    public struct AdminCap has key, store {
        id: UID,
    }
    public struct WEATHER_ORACLE has drop{}

    public struct WeatherOracle has key{
        id: UID,
        address: address,
        name: String,
        description: String,
    }

    

    public struct WeatherNFT has key, store{
        id: UID,
        geo_id: u64,
        name: String,
        country: String,
        latitude: u64,
        is_positive_latitude: bool,
        longtitude: u64,
        is_positive_longtitude: bool,
        weather_id: u64,
        temp: u64,
        pressure: u64,
        humidity: u64,
        visibility: u64,
        wind_speed: u64,
        wind_deg: u64,
        wind_gust: Option<u64>,
        clouds: u64,
        dt: u64,
    }

    public struct CityWeatherOracle has key, store {
        id: UID,
        geo_id: u64,
        name: String,
        country: String,
        latitude: u64,
        is_positive_latitude: bool,
        longtitude: u64,
        is_positive_longtitude: bool,
        weather_id: u64,
        temp: u64,
        pressure: u64,
        humidity: u64,
        visibility: u64,
        wind_speed: u64,
        wind_deg: u64,
        wind_gust: Option<u64>,
        clouds: u64,
        dt: u64,
    }
    fun init(otw: WEATHER_ORACLE, ctx: &mut TxContext){
        package::claim_and_keep(otw, ctx);
        let new_admin_cap = AdminCap { id: object::new(ctx) };
        let new_oracle = WeatherOracle{
            id: object::new(ctx),
            address: ctx.sender(),
            name: b"Anderson Oracle".to_string(),
            description: b"This is Anderson Oracle".to_string(),
        };
        transfer::transfer(new_admin_cap, ctx.sender());
        transfer::share_object(new_oracle);
    }

    public fun add_city(
        _: &AdminCap,
        oracle: &mut WeatherOracle,
        geo_id: u64,
        name: String,
        country: String,
        latitude: u64,
        positive_latitude: bool,
        longtitude: u64,
        positive_longtitude: bool,
        ctx: &mut TxContext,
    ){
        let new_city = CityWeatherOracle {
            id: object::new(ctx),
            geo_id: geo_id,
            name: name,
            country: country,
            latitude: latitude,
            is_positive_latitude: positive_latitude,
            longtitude,
            is_positive_longtitude: positive_longtitude,
            weather_id:0,
            temp:0,
            pressure:0,
            humidity:0,
            visibility:0,
            wind_speed:0,
            wind_deg:0,
            wind_gust:option::none(),
            clouds:0,
            dt:0,
        };
        dof::add<u64, CityWeatherOracle>(&mut oracle.id, new_city.geo_id, new_city);
    }
    public fun remove(
        _: &AdminCap,
        oracle: &mut WeatherOracle,
        geo_id: u64
    ){
        // In this function, we remove the city out of the oracle, then remove the city
        let CityWeatherOracle{
            id,
            geo_id:_,
            name:_,
            country:_,
            latitude:_,
            is_positive_latitude: _,
            longtitude: _,
            is_positive_longtitude: _,
            weather_id:_,
            temp:_,
            pressure:_,
            humidity:_,
            visibility:_,
            wind_speed:_,
            wind_deg:_,
            wind_gust:_,
            clouds:_,
            dt:_,
        } = dof::remove<u64, CityWeatherOracle>(&mut oracle.id, geo_id);
        object::delete(id);
    }

    public fun update(
        _: &AdminCap,
        oracle: &mut WeatherOracle,
        _geo_id:u64,
        _weather_id: u64,
        _temp:u64,
        _pressure:u64,
        _humidity:u64,
        _visibility:u64,
        _wind_speed:u64,
        _wind_deg:u64,
        _wind_gust:Option<u64>,
        _clouds:u64,
        _dt:u64,
    ){
        let updated_city = dof::borrow_mut<u64, CityWeatherOracle>(&mut oracle.id, _geo_id);
        updated_city.geo_id = _geo_id;
        updated_city.weather_id=_weather_id;
        updated_city.temp=_temp;
        updated_city.pressure=_pressure;
        updated_city.humidity=_humidity;
        updated_city.visibility=_visibility;
        updated_city.wind_speed=_wind_speed;
        updated_city.wind_deg=_wind_deg;
        updated_city.wind_gust=_wind_gust;
        updated_city.clouds=_clouds;
        updated_city.dt=_dt;
    }
    public fun get_city_by_oracle(oracle: &WeatherOracle, geo_id:u64):&CityWeatherOracle{
        let query = dof::borrow<u64, CityWeatherOracle>(&oracle.id, geo_id);
        query
    }
    #[allow(lint(self_transfer))]
    public fun mint_weather_nft(oracle: &WeatherOracle, geo_id:u64, ctx: &mut TxContext){
        let minted_city = dof::borrow<u64, CityWeatherOracle>(&oracle.id, geo_id);
        let weather_nft=WeatherNFT {
            id: object::new(ctx),
            geo_id:minted_city.geo_id,
            name:minted_city.name,
            country: minted_city.country,
            latitude:minted_city.latitude,
            is_positive_latitude:minted_city.is_positive_latitude,
            longtitude:minted_city.longtitude,
            is_positive_longtitude:minted_city.is_positive_longtitude,
            weather_id:minted_city.weather_id,
            temp:minted_city.temp,
            pressure:minted_city.temp,
            humidity:minted_city.humidity,
            visibility:minted_city.visibility,
            wind_speed:minted_city.wind_speed,
            wind_deg:minted_city.wind_deg,
            wind_gust:minted_city.wind_gust,
            clouds:minted_city.clouds,
            dt:minted_city.dt,
        };
        transfer::public_transfer(weather_nft, ctx.sender());
    }


    public fun get_city_name(oracle: &WeatherOracle, geo_id: u64):String{
        let city = get_city_by_oracle(oracle, geo_id);
        city.name
    }
    public fun get_city_country(oracle: &WeatherOracle, geo_id: u64):String{
        let city = get_city_by_oracle(oracle, geo_id);
        city.country
    }
    public fun get_city_latitude(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.latitude
    }
    public fun get_city_is_positive_latitude(oracle: &WeatherOracle, geo_id: u64):bool{
        let city = get_city_by_oracle(oracle, geo_id);
        city.is_positive_latitude
    }
    public fun get_city_longtitude(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.longtitude
    }
    public fun get_city_is_positive_longtitude(oracle: &WeatherOracle, geo_id: u64):bool{
        let city = get_city_by_oracle(oracle, geo_id);
        city.is_positive_longtitude
    }
    public fun get_city_weather_id(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.weather_id
    }
    public fun get_city_temp(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.temp
    }
    public fun get_city_pressure(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.pressure
    }
    public fun get_city_humidity(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.humidity
    }
    public fun get_city_visibility(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.visibility
    }
    public fun get_city_wind_speed(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.wind_speed
    }
    public fun get_city_wind_deg(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.wind_deg
    }
    public fun get_city_wind_gust(oracle: &WeatherOracle, geo_id: u64):Option<u64>{
        let city = get_city_by_oracle(oracle, geo_id);
        city.wind_gust
    }
    public fun get_city_clouds(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.clouds
    }
    public fun get_city_date_time(oracle: &WeatherOracle, geo_id: u64):u64{
        let city = get_city_by_oracle(oracle, geo_id);
        city.dt
    }

    

}

