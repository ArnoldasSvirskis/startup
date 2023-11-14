```flux
metaData = from(bucket: "metadata")
  |> range(start: 0) 
  |> filter(fn: (r) => r["_measurement"] == "object_parameter")
  |> filter(fn: (r) => r["_field"] == "area")
  |> last()
  |> drop(columns: ["_measurement","_start","_stop","_time"])
  |> pivot(
    rowKey: ["CustomerId", "EseObjectId"],
    columnKey: ["_field"],
    valueColumn: "_value"
  )

data = from(bucket: "current")
  |> range(start: -12mo, stop: 11mo)
  |> filter(fn: (r) =>
    r["DataDomain"] == "energy-consumption-refrigeration" or
    r["DataDomain"] == "energy-consumption-outdoor-lighting" or
    r["DataDomain"] == "energy-consumption-lighting" or
    r["DataDomain"] == "energy-consumption"
  )
  |> filter(fn: (r) => r["EseObjectId"] == "775")
  |> aggregateWindow(every: 1d, fn: mean, createEmpty: false)

join(
  tables: {metaData, data},
  on: ["EseObjectId", "CustomerId"]
)
```

```flux
metaData=from(bucket: "metadata")
  |> range(start: 0) 
  |> filter(fn: (r) => r["_measurement"] == "device")
  |> last()
  |> drop(columns: ["_value","_field","_measurement","_start","_stop","_time"])

eventData = from(bucket: "raw_data")
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r["_measurement"] == "Temperature")
  |> aggregateWindow(every: 1h, fn: mean, createEmpty: false)

join(
  tables: { metaData,  eventData},
  on: ["EseDeviceId","CustomerId","EseObjectId"]
)
|> keep(columns:["ObjectName","_time","_value"])
```
