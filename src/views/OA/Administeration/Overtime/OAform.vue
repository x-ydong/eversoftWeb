<template>
  <div id="app" class="advanced-form">
    <el-form :ref="formName" class="form" :model="form" size="mini">
      <el-row>
        <el-col :span="18 || item.width" style="padding-right: 10px;display: flex;align-items: center;">
          <template v-for="item in configuration">
            <el-form-item
              v-if="item.fieldName=='province'"
              :key="item.fieldName"
              style="width:50%;"
              label="车牌号码"
              label-width="120px"
              :prop="item.fieldName"
              :rules="item.validateRules"
            >
              <el-select
                v-model="form[item.fieldName]"
                placeholder="省"
                style="min-width:60px;"
              >
                <el-option
                  v-for="option in item.dataSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              v-else-if="item.fieldName=='areaCode'"
              :key="item.fieldName"
              :prop="item.fieldName"
              :rules="item.validateRules"
              style="margin-right:10px;margin-left:10px;"
            >
              <el-select
                v-model="form[item.fieldName]"
                placeholder="区号"
                style="min-width:60px;"
              >
                <el-option
                  v-for="option in item.dataSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              v-else-if="item.fieldName=='carCode'"
              :key="item.fieldName"
              :prop="item.fieldName"
              :rules="item.validateRules"
            >
              <el-input
                v-model="form[item.fieldName]"
                style="min-width:100px;"
                placeholder="车牌号码"
                maxlength="6"
                minlength="4"
                @keyup.native="inputUp"
              />
            </el-form-item>
          </template>
        </el-col>
        <template v-for="(item, index) in configuration">
          <template v-if="item.fieldName=='province'||item.fieldName=='areaCode'||item.fieldName=='carCode'" />
          <el-col v-else-if="item.visible" :key="index" :span="18 || item.width" style="padding-right: 10px;">
            <el-form-item
              style="width:100%"
              :label="item.label"
              :prop="item.fieldName"
              :label-width="item.labelWidth || '120px'"
              :rules="item.validateRules"
            >
              <el-input
                v-if="item.inputType === 'input'"
                v-model="form[item.fieldName]"
                :disabled="item.readonly"
                :placeholder="item.label"
                @input="
                  val => {
                    handleFormInputChange(val, item);
                  }
                "
              />
              <el-input
                v-else-if="item.inputType === 'textarea'"
                v-model="form[item.fieldName]"
                type="textarea"
                :disabled="item.readonly"
                :placeholder="item.label"
                @dblclick.native="handleTextareaDblclick(item.fieldName)"
              />
              <el-date-picker
                v-else-if="item.inputType === 'datetime'"
                v-model="form[item.fieldName]"
                type="datetime"
                :placeholder="item.label"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                style="width: 100%"
                size="mini"
                :disabled="item.readonly"
              />
              <el-date-picker
                v-else-if="item.inputType === 'date'"
                v-model="form[item.fieldName]"
                type="date"
                :placeholder="item.label"
                style="width: 100%"
                value-format="yyyy-MM-dd"
                :disabled="item.readonly"
              />
              <el-date-picker
                v-else-if="item.inputType === 'timerange'"
                v-model="form[item.fieldName]"
                type="datetimerange"
                range-separator="|"
                :start-placeholder="item.label"
                end-placeholder="结束日期"
                format="yyyy-MM-dd HH:mm:ss"
                value-format="yyyy-MM-dd HH:mm:ss"
                style="width: 100%"
                :disabled="item.readonly"
              />
              <el-date-picker
                v-else-if="item.inputType === 'daterange'"
                v-model="form[item.fieldName]"
                type="daterange"
                range-separator="|"
                :start-placeholder="item.label"
                end-placeholder="结束日期"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                style="width: 100%"
                :disabled="item.readonly"
              />
              <el-input
                v-else-if="item.inputType === 'dialog'"
                v-model="form[item.fieldName]"
                :disabled="item.readonly"
                placeholder="请选择"
                @click.native="
                  item.readonly
                    ? () => false
                    : handleChooseDialog(item.fieldName)
                "
              />

              <el-input
                v-else-if="item.inputType === 'money'"
                v-model="form[item.fieldName]"
                :disabled="item.readonly"
              />

              <el-input
                v-else-if="item.inputType === 'text'"
                v-model="form[item.fieldName]"
                :disabled="item.readonly"
                :placeholder="item.label"
              />

              <el-select
                v-else-if="item.inputType === 'select'"
                v-model="form[item.fieldName]"
                style="width: 100%"
                :placeholder="item.label"
                :multiple="item.fieldName=='notifyObjectRoleIds'"
                :collapse-tags="item.fieldName=='notifyObjectRoleIds'"
                clearable
                :disabled="item.readonly"
                :filter-method="
                  val => {
                    filter(val, index);
                  }
                "
                :filterable="item.filterable || false"
                @change="selectChange($event,item.fieldName)"
                @visible-change="val => handleVisibleChange(val, index)"
              >
                <el-option
                  v-for="option in item.dataSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>

              <el-select
                v-else-if="item.inputType === 'editable-select'"
                v-model="form[item.fieldName]"
                filterable
                allow-create
                default-first-option
                style="width: 100%"
                :placeholder="item.label"
                clearable
                :disabled="item.readonly"
                :filter-method="
                  val => {
                    filter(val, index);
                  }
                "
                @visible-change="val => handleVisibleChange(val, index)"
              >
                <el-option
                  v-for="option in item.dataSource"
                  :key="option.key"
                  :value="option.value"
                  :label="option.label"
                />
              </el-select>
              <el-radio-group
                v-else-if="item.inputType === 'radio'"
                v-model="form[item.fieldName]"
                style="width: 100%"
                :disabled="item.readonly"
              >
                <el-radio v-for="option in item.dataSource" :key="option.key" :label="option.key">
                  {{ option.label }}
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </template>

        <!-- 操作按钮 -->
        <el-col v-if="buttonData && buttonData.length > 0" :span="20" class="corp-btns">
          <el-button
            v-for="(item2, index2) in buttonData"
            :key="index2"
            :type="item2.type"
            :icon="item2.icon"
            size="mini"
            @click="clickFormBtn(item2.handleType)"
          >{{ item2.text }}</el-button>
        </el-col>
      </el-row>
    </el-form>

  </div>
</template>

<script>
import ChoosePeople from '@/components/ChoosePeople'
import {
  iframeLocation
} from '@/utils/index.js'
import bus from '@/utils/bus'

export default {
  name: 'App',
  components: {
    ChoosePeople
  },
  props: {
    minHeight: {
      type: String,
      default: 'auto'
    },
    configuration: {
      type: Array,
      default: () => []
    },
    formName: {
      type: String,
      default: 'formName'
    },
    formData: {
      type: Object,
      default() {
        return {}
      }
    },
    loading: {
      type: Boolean,
      default: true
    },
    funType: {
      type: String,
      default: 'bill'
    },
    // 本弹窗的id
    layerid: {
      type: String,
      default: ''
    },
    buttonData: {
      type: Array,
      default: () => []
    },
    peopleMultiple: {// 人物是否多选
      type: Boolean,
      default: false
    },
    type: {// 新增/编辑/其他
      type: String,
      default: 'add'
    }

  },
  data() {
    return {
      form: {},
      layerId: ''
    }
  },
  watch: {
    'form.beginTime'(val) {
      if (this.form.endTime && val) {
        if (new Date(val).getTime() >= new Date(this.form.endTime).getTime()) {
          this.$message.error('开始时间必须小于结束时间')
        } else {
          this.form.timeLength = ((new Date(this.form.endTime).getTime() - new Date(val).getTime()) / 1000 / 60 / 60).toFixed(2)
        }
      }
    },
    'form.endTime'(val) {
      if (this.form.beginTime && val) {
        if (new Date(val).getTime() <= new Date(this.form.beginTime).getTime()) {
          this.$message.error('结束时间必须大于开始时间')
        } else {
          this.form.timeLength = ((new Date(val).getTime() - new Date(this.form.beginTime).getTime()) / 1000 / 60 / 60).toFixed(2)
        }
      }
    }
  },
  created() {
    bus.$on('formReceive', this.receivePeople)
  },
  mounted() {
    this.configuration.forEach(item => {
      this.$set(this.form, item.fieldName, '')
    })
    Object.assign(this.form, this.formData)
  },
  destroyed() {
    bus.$off('formReceive')
  },
  methods: {
    // input框值变化触发
    handleFormInputChange(val, item) {
      if (this.form.beginMileage && this.form.endMileage) {
        this.form.mileage = parseFloat(this.form.endMileage) - parseFloat(this.form.beginMileage)
      }
      if (item.fieldName === 'beginMileage' || item.fieldName === 'endMileage') {
        this.$nextTick(() => {
          this.form[item.fieldName] = this.form[item.fieldName].replace(/[^\d]/g, '')
        })
      }
    },
    // textarea框双击触发
    handleTextareaDblclick(val, item) {

    },
    /**
     * 表头select下拉框隐藏时恢复数据
     */
    handleVisibleChange(v, index, name) {
      if (!v && Array.isArray(this.configuration[index].dataSource)) {
        setTimeout(() => {
          this.configuration[index].dataSource = this.configuration[
            index
          ].dataSourceCopy
        }, 500)
      }
    },
    inputUp(e) {
      let value = e.target.value
      if (e.keyCode == 73 || e.keyCode == 79) {
        value = value.slice(0, value.length - 1)
      }
      value = value.replace(/[\W]/g, '')
      this.form.carCode = value
    },
    // 下拉框改变事件
    selectChange(val, name) {
      if (name == 'participationDept') {
        this.form.participationDeptId = val
      }
    },
    clickFormBtn(type) {
      if (type === 'submit') {
        this.$refs[this.formName].validate(res => {
          if (res) {
            bus.$emit('AddOrEdit', this.form, this.type)
            this.$layer.close(this.layerid)
          }
        })
      } else {
        this.$layer.close(this.layerid)
      }
    },
    handleChooseDialog(val) {
      // 拿对应的dialog数据
      switch (val) {
        case val:
          if (val == 'attendee' || val == 'peopleOnLeave' || val == 'trainPeople' || val == 'workPeoples' || val == 'outPeoples') {
            this.peopleMultiple = true
          }
          this.$layer.iframe({
            content: {
              content: ChoosePeople,
              parent: this,
              data: {
                fieldName: val,
                multiple: this.peopleMultiple,
                methodName: 'formReceive'
              }
            },
            area: ['700px', '650px'],
            title: '选择员工',
            shade: true,
            shadeClose: false,
            offset: iframeLocation(700, 650),
            maxmin: false, // 开启最大化最小化
            resize: true // 允许拉伸
          })
          break
      }
    },
    // 接收出差人
    receivePeople({ fieldName, data }) {
      if (fieldName == 'participationPeople') {
        this.form[fieldName] = data.map(item => item.name).join(' ')
        this.form.participationPeopleId = data.map(item => item.id).join(' ')
        console.log(this.form[fieldName], this.form.participationPeopleId)
      } else if (fieldName == 'workPeoples') {
        this.form[fieldName] = data.map(item => item.name).join(' ')
        this.form.workPeopleIds = data.map(item => item.id)
      } else if (fieldName == 'outPeoples') {
        this.form[fieldName] = data.map(item => item.name).join(' ')
        this.form.outPeopleIds = data.map(item => item.id)
      } else {
        this.form[fieldName] = data.map(item => item.name).join(' ')
        this.form[`${fieldName}Copy`] = data
      }
    }
  }
}
</script>

<style scoped>
#app {
  font-family: "Avenir", Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
}

.el-input__suffix {
  cursor: pointer;
}

::v-deep .el-table th.gutter {
  display: table-cell !important;
}

.advanced-form ::v-deep .el-select .el-input.is-disabled .el-input__inner {
  height: 28px !important;
}

.advanced-form ::v-deep .el-input--mini .el-input__inner {
  height: 28px !important;
}

.corp-btns {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

::v-deep .el-input.is-disabled .el-input__inner {
  background-color: #fff;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

::v-deep .el-textarea.is-disabled .el-textarea__inner {
  background-color: #fff;
  border-color: #dfe4ed;
  color: #000;
  cursor: not-allowed;
}

::v-deep .el-row {
  display: flex;
  flex-wrap: wrap;
}

::v-deep .el-form {
  background-color: #fff;
  border-radius: 5px;
  padding-top: 10px;
}

.form-ele {
  background-color: #fff;
}

::v-deep body {
  font-family: Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB,
    Microsoft YaHei, Arial, sans-serif;
}

::v-deep .table-th .el-table thead th {
  height: 29px !important;
  padding: 0 !important;
  background-color: #999da5 !important;
  color: #fff !important;
}

.reditem ::v-deep .el-form-item__label {
  color: #F56C6C;
}
.el-select ::v-deep .el-select__tags{
  max-width: 100% !important;
}
</style>
