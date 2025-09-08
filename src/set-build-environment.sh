#!/bin/bash
# A script to set build environment variables based on branch

PIPELINE_NAME=$1
if [ ! -z "$1" ]; then
    PIPELINE_NAME=$1
else
    PIPELINE_NAME=$BITBUCKET_BRANCH
fi

echo "Running pipelines for::$PIPELINE_NAME"

set_environment_variables() {
    export SERVER_USERNAME_IP_ADDRESS=$1
    export PEM_KEY=$2
    export ENVIRONMENT=$3
}

###
# Main body of script starts here
###

if [ "$PIPELINE_NAME" == "main" ]; then
    set_environment_variables "$PROD_SERVER_USERNAME_IP_ADDRESS" "$PROD_SERVER_PEM" "$PROD_ENVIRONMENT_NAME"
elif [ "$PIPELINE_NAME" == "dev" ]; then
    set_environment_variables "$DEV_ML_SERVER_USERNAME_IP_ADDRESS" "$DEV_ML_SERVER_PEM" "$DEV_ENVIRONMENT_NAME"
else
    echo "Dev depolyment settings will be used."
    # set_environment_variables "$DEV_HASURA_URL" "$DEV_HASURA_ADMIN_SECRET"

fi

echo "To URL while leaving:: $SERVER_USERNAME_IP_ADDRESS"
echo "To URL while leaving:: $PEM_KEY"
echo "To URL while leaving:: $ENVIRONMENT"
