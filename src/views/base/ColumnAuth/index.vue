<template>
  <div style="margin: 25px">
    <el-select
      v-model="value"
      placeholder="请选择"
      style="margin-bottom: 20px"
      @change="handleSelectChange"
    >
      <el-option
        v-for="item in options"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
    <el-tabs v-model="activeName" type="border-card">
      <el-tab-pane
        v-for="(item, index) in formData"
        :key="index"
        :label="item.name"
        :name="'' + index"
      >
        <!-- form -->
        <div v-if="item.layoutDetailsDtos[0].layoutType == 'form'">
          <el-row class="sort-row">
            <el-button-group>
              <el-button
                type="primary"
                icon="el-icon-top"
                size="mini"
                @click="moveTop"
              >顶部</el-button>
              <el-button
                type="primary"
                icon="el-icon-arrow-up"
                size="mini"
                @click="moveUp"
              >上移</el-button>
              <el-button
                type="primary"
                icon="el-icon-arrow-down"
                size="mini"
                @click="moveDown"
              >下移</el-button>
              <el-button
                type="primary"
                icon="el-icon-bottom"
                size="mini"
                @click="moveBottom"
              >底部</el-button>
            </el-button-group>
            <el-button
              type="success"
              size="mini"
              @click="saveColumnConfig"
            >保存</el-button>
          </el-row>
          <el-table
            :data="item.layoutDetailsDtos"
            border
            stripe
            size="mini"
            highlight-current-row
            @current-change="handleBodyCurrentChange"
          >
            <el-table-column
              prop="sort"
              label="序号"
              width="100"
            />
            <el-table-column
              prop="fieldName"
              label="字段名称"
              width="180"
            />
            <el-table-column prop="label" label="显示名称" width="180">
              <template v-slot="scope">
                <el-input
                  v-model="scope.row.label"
                  placeholder="请输入内容"
                />
              </template>
            </el-table-column>
            <el-table-column prop="width" label="显示宽度" width="100">
              <template v-slot="scope">
                <el-input
                  v-model="scope.row.width"
                  placeholder="请输入内容"
                />
              </template>
            </el-table-column>
            <el-table-column prop="visible" label="是否显示" width="100">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.visible" />
              </template>
            </el-table-column>
            <el-table-column label="显示类型" width="180">
              <template v-slot="scope">
                <el-select
                  v-if="scope.row.layoutType == 'form'"
                  v-model="scope.row.inputType"
                >
                  <el-option
                    v-for="item in inputTypeArr"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
                <el-select
                  v-else-if="scope.row.layoutType == 'table'"
                  v-model="scope.row.inputType"
                >
                  <el-option
                    v-for="item in tableArr"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="是否只读" width="100">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.readonly" />
              </template>
            </el-table-column>
            <el-table-column label="用户角色">
              <template v-slot="scope">
                <el-select
                  v-model="scope.row.authConfig"
                  multiple
                  placeholder="请选择"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in roles"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <!-- table -->
        <div v-else>
          <el-row class="sort-row">
            <el-button-group>
              <el-button
                type="primary"
                icon="el-icon-top"
                size="mini"
                @click="moveTop"
              >顶部</el-button>
              <el-button
                type="primary"
                icon="el-icon-arrow-up"
                size="mini"
                @click="moveUp"
              >上移</el-button>
              <el-button
                type="primary"
                icon="el-icon-arrow-down"
                size="mini"
                @click="moveDown"
              >下移</el-button>
              <el-button
                type="primary"
                icon="el-icon-bottom"
                size="mini"
                @click="moveBottom"
              >底部</el-button>
            </el-button-group>
            <el-button
              type="success"
              size="mini"
              @click="saveColumnConfig"
            >保存</el-button>
          </el-row>
          <el-table
            :data="item.layoutDetailsDtos"
            border
            stripe
            highlight-current-row
            size="small"
            @current-change="handleBodyCurrentChange"
          >
            <el-table-column
              prop="sort"
              label="序号"
              width="100"
            />
            <el-table-column
              prop="fieldName"
              label="字段名称"
              width="180"
            />
            <el-table-column prop="label" label="显示名称" width="180">
              <template v-slot="scope">
                <el-input
                  v-model="scope.row.label"
                  placeholder="请输入内容"
                />
              </template>
            </el-table-column>
            <el-table-column prop="width" label="显示宽度" width="100">
              <template v-slot="scope">
                <el-input
                  v-model="scope.row.width"
                  placeholder="请输入内容"
                />
              </template>
            </el-table-column>
            <el-table-column prop="visible" label="是否显示" width="100">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.visible" />
              </template>
            </el-table-column>
            <el-table-column label="显示类型" width="180">
              <template v-slot="scope">
                <el-select
                  v-if="scope.row.layoutType == 'form'"
                  v-model="scope.row.inputType"
                >
                  <el-option
                    v-for="item in inputTypeArr"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
                <el-select
                  v-else-if="scope.row.layoutType == 'table'"
                  v-model="scope.row.inputType"
                >
                  <el-option
                    v-for="item in tableArr"
                    :key="item.value"
                    :label="item.label"
                    :value="item.value"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="是否只读" width="100">
              <template v-slot="scope">
                <el-checkbox v-model="scope.row.readonly" />
              </template>
            </el-table-column>
            <el-table-column prop="label" label="数据源" width="240">
              <template v-slot="scope">
                <el-input
                  v-model="scope.row.dataSource"
                  placeholder="请输入内容"
                />
              </template>
            </el-table-column>
            <el-table-column label="用户角色">
              <template v-slot="scope">
                <el-select
                  v-model="scope.row.authConfig"
                  multiple
                  placeholder="请选择"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in roles"
                    :key="item.id"
                    :label="item.name"
                    :value="item.id"
                  />
                </el-select>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
      <!-- <el-tab-pane label="表头配置" name="head" v-if="headname"></el-tab-pane>
      <el-tab-pane label="明细配置" name="body" v-if="bodyname"></el-tab-pane>-->
    </el-tabs>
    <!-- <el-row type="flex" justify="left" style="margin-top: 25px;padding-bottom:25px;">
      <el-button type="primary" v-on:click="saveColumnConfig">保存</el-button>
      <el-button v-on:click="quxiao">取消</el-button>
    </el-row> -->
  </div>
</template>

<script>
import request from '@/utils/request'
import bus from '@/utils/bus'
import { findConfig } from '@/utils/configuration.js'
import { getAll } from '@/api/system/role'
import { findUserById } from '@/api/order'
export default {
  props: {
    layerid: {
      // 自动注入的layerid
      type: String,
      default: ''
    }
    // formData: {
    //   type: Array,
    //   default: () => []
    // }
  },
  data() {
    return {
      totalForm:null,
      rolesCopy: [], // 选中的角色列表
      roles: [], // 角色下拉
      activeName: 0,
      columnDatacurrentRow: null,
      formData: [],
      //   configurationArr:[],
      options: [
        //   入库
        {
          value: '领料还库',
          label: '领料还库'
        },
        {
          value: '成品入库',
          label: '成品入库'
        },
        {
          value: '销退入库',
          label: '销退入库'
        },
        {
          value: '调拨入库',
          label: '调拨入库'
        },
        {
          value: '采购入库',
          label: '采购入库'
        },
        {
          value: '盘盈入库',
          label: '盘盈入库'
        },
        {
          value: '外协入库',
          label: '外协入库'
        },
        {
          value: '其他入库',
          label: '其他入库'
        },
        {
          value: '半成品入库',
          label: '半成品入库'
        },
        // 出库
        {
          value: '生产领料',
          label: '生产领料'
        },
        {
          value: '销售出库',
          label: '销售出库'
        },
        {
          value: '调拨出库',
          label: '调拨出库'
        },
        {
          value: '采退',
          label: '采退'
        },
        {
          value: '盘亏出库',
          label: '盘亏出库'
        },
        {
          value: '外协领料',
          label: '外协领料'
        },
        {
          value: '其他出库',
          label: '其他出库'
        },
        {
          value: '半成品出库',
          label: '半成品出库'
        }
      ],
      value: '领料还库',
      inputTypeArr: [
        { label: 'input', value: 'input' },
        { label: 'textarea', value: 'textarea' },
        { label: 'datetime', value: 'datetime' },
        { label: 'date', value: 'date' },
        { label: 'timerange', value: 'timerange' },
        { label: 'daterange', value: 'daterange' },
        { label: 'dialog', value: 'dialog' },
        { label: 'money', value: 'money' },
        { label: 'text', value: 'text' },
        { label: 'select', value: 'select' },
        { label: 'editable-select', value: 'editable-select' },
        { label: 'multi-select', value: 'multi-select' },
        { label: 'radio', value: 'radio' }
      ],
      tableArr: [
        { label: 'input', value: 'input' },
        { label: 'switch ', value: 'switch ' },
        { label: 'date', value: 'date' },
        { label: 'datetime', value: 'datetime' },
        { label: 'checkbox ', value: 'checkbox ' },
        { label: 'dialog', value: 'dialog' },
        { label: 'select', value: 'select' },
        { label: 'text', value: 'text' }
      ]
    }
  },
  created() {
    // console.log(this.$store.getters.user.id);
    findUserById({ id: this.$store.getters.user.id }).then((res) => {
      if (res.success) {
        const flag = res.data.content.roles.some((item) => {
          return item.name == '管理员' || item.name == "admin" || item.name == "最高权限" 
        })
        if (!flag) {
          this.$message({
            message: '您暂无管理员权限',
            type: 'warning'
          })
          this.$store.dispatch('tagsView/delView', {
            fullPath: '/base/ColumnAuth',
            hash: '',
            name: '列权限设置',
            path: '/base/ColumnAuth',
            title: '列权限设置'
          })
          this.$router.push('/')
        }
      }
    })
    // console.log(this.formData);
  },
  async mounted() {
    await this.getRoles()
    this.value = '领料还库'
    await this.handleSelectChange('领料还库')
  },
  methods: {
    //   获取用户角色
    getRoles() {
      getAll()
        .then((res) => {
          this.roles = res.data.content
        })
        .catch(() => {})
    },
    // 页面下拉
    handleSelectChange(val) {
      // console.log(val, "val");
      var formDataUpperConfig = ''
      var tableDataConfig = ''
      var formDataLowerConfig = ''
      switch (val) {
        case '领料还库':
          formDataUpperConfig = findConfig('778')
          tableDataConfig = findConfig('779')
          formDataLowerConfig = findConfig('780')
          break
        case '成品入库':
          formDataUpperConfig = findConfig('785')
          tableDataConfig = findConfig('786')
          formDataLowerConfig = findConfig('787')
          break
        case '销退入库':
          formDataUpperConfig = findConfig('792')
          tableDataConfig = findConfig('793')
          formDataLowerConfig = findConfig('794')
          break
        case '调拨入库':
          formDataUpperConfig = findConfig('799')
          tableDataConfig = findConfig('800')
          formDataLowerConfig = findConfig('801')
          break
        case '采购入库':
          formDataUpperConfig = findConfig('806')
          tableDataConfig = findConfig('807')
          formDataLowerConfig = findConfig('808')
          break
        case '盘盈入库':
          formDataUpperConfig = findConfig('813')
          tableDataConfig = findConfig('814')
          formDataLowerConfig = findConfig('815')
          break
        case '外协入库':
          formDataUpperConfig = findConfig('820')
          tableDataConfig = findConfig('821')
          formDataLowerConfig = findConfig('822')
          break
        case '其他入库':
          formDataUpperConfig = findConfig('827')
          tableDataConfig = findConfig('828')
          formDataLowerConfig = findConfig('829')
          break
        case '半成品入库':
          formDataUpperConfig = findConfig('895')
          tableDataConfig = findConfig('896')
          formDataLowerConfig = findConfig('897')
          break
        case '生产领料':
          formDataUpperConfig = findConfig('835')
          tableDataConfig = findConfig('836')
          formDataLowerConfig = findConfig('837')
          break
        case '销售出库':
          formDataUpperConfig = findConfig('842')
          tableDataConfig = findConfig('843')
          formDataLowerConfig = findConfig('844')
          break
        case '调拨出库':
          formDataUpperConfig = findConfig('850')
          tableDataConfig = findConfig('851')
          formDataLowerConfig = findConfig('852')
          break
        case '采退':
          formDataUpperConfig = findConfig('857')
          tableDataConfig = findConfig('858')
          formDataLowerConfig = findConfig('859')
          break
        case '盘亏出库':
          formDataUpperConfig = findConfig('864')
          tableDataConfig = findConfig('865')
          formDataLowerConfig = findConfig('866')
          break
        case '外协领料':
          formDataUpperConfig = findConfig('871')
          tableDataConfig = findConfig('872')
          formDataLowerConfig = findConfig('873')
          break
        case '其他出库':
          formDataUpperConfig = findConfig('878')
          tableDataConfig = findConfig('879')
          formDataLowerConfig = findConfig('880')
          break
        case '半成品出库':
          formDataUpperConfig = findConfig('890')
          tableDataConfig = findConfig('891')
          formDataLowerConfig = findConfig('892')
          break
      }
      // console.log(formDataUpperConfig,tableDataConfig,formDataLowerConfig);
      formDataUpperConfig.layoutDetailsDtos.forEach((item) => {
        if (
          item.authConfig &&
          item.authConfig.length > 0 &&
          !Array.isArray(item.authConfig)
        ) { item.authConfig = item.authConfig.split(',') }
      })
      tableDataConfig.layoutDetailsDtos.forEach((item) => {
        if (
          item.authConfig &&
          item.authConfig.length > 0 &&
          !Array.isArray(item.authConfig)
        ) { item.authConfig = item.authConfig.split(',') }
      })
      formDataLowerConfig.layoutDetailsDtos.forEach((item) => {
        if (
          item.authConfig &&
          item.authConfig.length > 0 &&
          !Array.isArray(item.authConfig)
        ) { item.authConfig = item.authConfig.split(',') }
      })
      this.formData = [
        formDataUpperConfig,
        tableDataConfig,
        formDataLowerConfig
      ]
      this.totalForm=JSON.parse(JSON.stringify(this.formData))
      //   console.log(this.formData, "configurationArr");
    },
    handleBodyCurrentChange(val) {
      this.columnDatacurrentRow = val
    },
    handleBodyCurrentChange2(val) {
      this.columnDatacurrentRow = val
    },
    moveTop() {
      if (this.columnDatacurrentRow === null) return false
      toFirst(
        this.formData[this.activeName].layoutDetailsDtos,
        this.columnDatacurrentRow
      )
      this.reSort()
    },
    moveUp() {
      if (this.columnDatacurrentRow === null) return false
      upGo(
        this.formData[this.activeName].layoutDetailsDtos,
        this.columnDatacurrentRow
      )
      this.reSort()
    },
    moveDown() {
      if (this.columnDatacurrentRow === null) return false
      downGo(
        this.formData[this.activeName].layoutDetailsDtos,
        this.columnDatacurrentRow
      )
      this.reSort()
    },
    moveBottom() {
      if (this.columnDatacurrentRow === null) return false
      toBottom(
        this.formData[this.activeName].layoutDetailsDtos,
        this.columnDatacurrentRow
      )
      this.reSort()
    },
    reSort() {
      for (
        let i = 0;
        i < this.formData[this.activeName].layoutDetailsDtos.length;
        i++
      ) {
        this.formData[this.activeName].layoutDetailsDtos[i].sort = i + 1
      }
    },
    /**
     * 保存操作
     */
    saveColumnConfig() {
      // debugger;
      const copyForm = JSON.parse(JSON.stringify(this.formData[this.activeName]))
      // const copyTotalForm=JSON.parse(JSON.stringify(this.totalForm[this.activeName]))
      copyForm.layoutDetailsDtos.forEach((item,index) => {
        if (item.authConfig && item.authConfig.length > 0) {
          item.authConfig = item.authConfig.join(',')
        } else {
          item.authConfig = ''
        }
        // item.sort=copyTotalForm.layoutDetailsDtos[index].sort
      })
      request({
        url: '/acl/layout',
        method: 'put',
        data: JSON.stringify(copyForm)
      })
        .then((res) => {
          if (res.success) {
            sessionStorage.removeItem("LAYOUT_DATA")
            // 更新vuex layout数据
            this.$store.dispatch('GetLayoutData').then((res) => {
              bus.$emit('refresh')
              this.handleSelectChange(this.value)
            })
            this.$message({
              message: '保存成功！',
              type: 'success'
            })

            this.$layer.close(this.layerid)
          }
        })
        .catch((err) => {
          this.$message.error('发生未知错误或服务器未连接，请稍后重试')
          this.$layer.close(this.layerid)
        })
    },
    quxiao() {
      this.$layer.close(this.layerid)
    }
  }
}
// 置顶移动
function toFirst(fieldData, val) {
  const index = fieldData.indexOf(val)
  if (index != 0) {
    fieldData.unshift(fieldData.splice(index, 1)[0])
  }
}
// up 上移动一格
function upGo(fieldData, val) {
  const index = fieldData.indexOf(val)
  if (index === 0) return false
  if (index != 0) {
    fieldData[index] = fieldData.splice(index - 1, 1, fieldData[index])[0]
  } else {
    fieldData.push(fieldData.shift())
  }
}
// down 下移动一格
function downGo(fieldData, val) {
  const index = fieldData.indexOf(val)
  if (index === fieldData.length - 1) return false
  if (index != fieldData.length - 1) {
    fieldData[index] = fieldData.splice(index + 1, 1, fieldData[index])[0]
  } else {
    fieldData.unshift(fieldData.splice(index, 1)[0])
  }
}
// 移动底部
function toBottom(fieldData, val) {
  const index = fieldData.indexOf(val)
  if (index === fieldData.length - 1) return false
  fieldData.push(fieldData.splice(index, 1)[0])
}
</script>

<style>
.sort-row {
  margin-bottom: 15px;
}
</style>
