import featureRegistry from '../../app/registry'
import { FEATURES } from '../../config/features'

function Slot({ name, ...props }) {
  const registeredComponents = featureRegistry
    .filter((feature) => {
      if (!feature.flag) return true

      return FEATURES[feature.flag] === true
    })
    .map((feature) => feature.slots?.[name])
    .filter(Boolean)

  if (registeredComponents.length === 0) {
    return null
  }

  return (
    <>
      {registeredComponents.map((Component, index) => (
        <Component key={`${name}-${index}`} {...props} />
      ))}
    </>
  )
}

export default Slot