import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { X } from 'lucide-react'
import { Button } from './ui/button'
import Indicators from './Indicators'
import HeartRateTracker from './HeartRateTracker'
import VitalTracker from './VitalTracker'
import type {State} from '../types'
//import { Input } from "@/components/ui/input"
//import { Label } from "@/components/ui/label"

interface Props {
  name : string,
  sex : string,
  age : number,
  heartRate : number,
  o2Sat : number,
  temp : number,
  ecg : string,
  status : State,
  offlineFor? : string,       // set when the band has stopped sending, e.g. "2 min"
  onRemove? : () => void,
}

function PatientCard(props : Props) {
  return (
    <Card className={`w-200px max-w-sm ${props.offlineFor ? "opacity-60" : ""}`}>
      <CardHeader>
        <CardTitle>{props.name}</CardTitle>
        <CardDescription>
            Waiting Room • {props.sex}, {props.age}y
        </CardDescription>
        <Indicators className="col-start-2 row-start-1 row-span-2" state={props.status} />
      </CardHeader>
      <CardContent className="flex flex-row">
            <HeartRateTracker className="flex" heartRate={props.heartRate}/>
            <div className="flex flex-col">
                <VitalTracker vitalname={"O2 Sat"} value={props.o2Sat} />
                <VitalTracker vitalname={"Temperature"} value={props.temp} />
                <VitalTracker vitalname={"ECG"} value={props.ecg} />
            </div>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        {props.offlineFor && (
          <div className="flex w-full items-center justify-between gap-2 text-muted-foreground">
            <span>No signal for {props.offlineFor}</span>
            <Button variant="outline" onClick={(e) => {
              e.preventDefault() // the card is a link to the patient page; don't open it
              props.onRemove?.()
            }}>
              <X /> Remove
            </Button>
          </div>
        )}
      </CardFooter>
    </Card>
  )
}

export default PatientCard;
