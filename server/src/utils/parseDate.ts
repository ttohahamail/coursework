export default function parseDate(value: any):Date | undefined
{
    if(typeof value !== 'string') return undefined

    const date = new Date(value)
    return isNaN(date.getTime()) ? undefined : date;
}