import { Reel } from '../kit'
import styles from './Scene.module.css'

/** На паузе ролик стоит на кадре, где станция уже работает, с */
const STILL = [1.4, 1.58, 1.58, 1.58, 1.58, 3.9, 2.6]
/** Передача менеджеру идёт медленнее: три поездки подряд иначе не прочитать */
const RATE = [1, 1, 1, 1, 1, 0.75, 1]

/** 3D-склад: на телефоне картинка едет к нужной станции (pan) */
export function Film({ step, run, pan }: { step: number; run: boolean; pan: string }) {
  return <Reel base="/cases/food-assistants/3d" stills={STILL} rates={RATE} step={step} run={run} pan={pan} className={styles.reel} />
}
